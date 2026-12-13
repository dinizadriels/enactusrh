import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "./db";
import type { SignatureCollection, SignatureSubmission } from "./signature-types";

const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" });

export function validDeadline(value: string) {
  if (value === "") return true;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value < today.format()) return false;
  const date = new Date(value + "T12:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value);
}

export function collectionStatus(row: {deadline: string; closedAt: Date | null; sourceId: number | null}): SignatureCollection["status"] {
  if (row.closedAt || row.sourceId === null) return "closed";
  return row.deadline && row.deadline < today.format() ? "expired" : "open";
}

const maxBytes = 5 * 1024 * 1024;

// Conferência de formato e tamanho. A validade da assinatura é verificada pelo RH.
export function inspectPdf(value: string) {
  if (typeof value !== "string" || value.length > Math.ceil(maxBytes / 3) * 4 + 64) return null;
  const prefix = /^data:(?:application\/(?:pdf|octet-stream))?;base64,/i.exec(value);
  if (!prefix) return null;
  const data = value.slice(prefix[0].length);
  const bytes = Buffer.from(data, "base64");
  if (bytes.length > maxBytes || bytes.toString("base64") !== data ||
      !bytes.subarray(0, 5).equals(Buffer.from("%PDF-")) ||
      !bytes.subarray(-1024).includes("%%EOF")) return null;
  const mb = bytes.length / (1024 * 1024);
  return {
    digest: createHash("sha256").update(bytes).digest("hex"),
    size: mb >= 1
      ? mb.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " MB"
      : Math.ceil(bytes.length / 1024) + " KB",
  };
}

// Uso exclusivo do painel, após requireStaffAccess. PDFs são buscados individualmente.
export async function listCollections(): Promise<SignatureCollection[]> {
  const rows = await prisma.signatureCollection.findMany({
    // Uma coleta sem origem só é útil ao RH se houver entregas a conferir ou consultar.
    where: { OR: [{ sourceId: { not: null } }, { submissions: { some: {} } }] },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, sourceId: true, title: true, code: true, description: true, deadline: true, closedAt: true, createdAt: true,
      recipients: {
        select: { memberId: true, member: { select: { name: true } } },
        orderBy: { member: { name: "asc" } },
      },
      submissions: {
        orderBy: { receivedAt: "desc" },
        select: {
          id: true, receivedAt: true, size: true, status: true, memberId: true,
          reviewer: true, reviewedAt: true, reason: true,
        },
      },
    },
  });
  return rows.map(row => {
    const approved = new Set(row.submissions.filter(s => s.status === "approved").map(s => s.memberId));
    return {
      id: row.id, sourceId: row.sourceId, code: row.code, title: row.title, description: row.description, deadline: row.deadline,
      status: collectionStatus(row), createdAt: row.createdAt.toISOString(),
      recipients: row.recipients.map(({memberId, member}) => ({
        memberId, name: member.name, approved: approved.has(memberId),
      })),
      submissions: row.submissions.map((s): SignatureSubmission => ({
        ...s,
        status: s.status === "approved" || s.status === "rejected" ? s.status : "waiting",
        receivedAt: s.receivedAt.toISOString(),
        reviewedAt: s.reviewedAt?.toISOString() ?? null,
      })),
    };
  });
}
