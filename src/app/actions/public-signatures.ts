"use server";

import { prisma } from "@/lib/db";
import { collectionStatus, inspectPdf } from "@/lib/signature-collections";

type PublicTerm =
  | { status: "open"; title: string; description: string; deadline: string; fileUrl: string }
  | { status: "missing" | "closed" | "expired" };

function validCode(code: string) {
  return typeof code === "string" && /^[A-Za-z0-9_-]{24}$/.test(code);
}

// Esta página nunca recebe a lista de pessoas, os envios ou o conteúdo da biblioteca.
export async function getPublicTerm(code: string): Promise<PublicTerm> {
  if (!validCode(code)) return { status: "missing" };
  const term = await prisma.signatureCollection.findUnique({
    where: { code },
    select: { sourceId: true, title: true, description: true, deadline: true, closedAt: true, fileUrl: true },
  });
  if (!term) return { status: "missing" };
  const status = collectionStatus(term);
  if (status !== "open") return { status };
  return { status, title: term.title, description: term.description, deadline: term.deadline, fileUrl: term.fileUrl };
}

const unavailable = { success: false, error: "Esta coleta não está mais disponível. Fale com o RH." };

export async function submitSignedPdf(code: string, fileUrl: string): Promise<{success: boolean; error?: string}> {
  if (!validCode(code)) return unavailable;
  const file = inspectPdf(fileUrl);
  if (!file) return { success: false, error: "Selecione um PDF válido de até 5 MB." };

  try {
    return await prisma.$transaction(async tx => {
      // Serializa o limite, a deduplicação e o encerramento da mesma coleta.
      const [row] = await tx.$queryRaw<{ id: string; sourceId: number | null; closedAt: Date | null; deadline: string; digest: string }[]>`
        SELECT id, "sourceId", "closedAt", deadline, digest FROM signature_collections WHERE code = ${code} FOR UPDATE
      `;
      if (!row || collectionStatus(row) !== "open") return unavailable;
      if (file.digest === row.digest) {
        return { success: false, error: "Este é o modelo em branco. Baixe o PDF assinado no GOV.BR e envie esse arquivo." };
      }

      const collectionId = row.id;
      const duplicate = await tx.signatureSubmission.findUnique({
        where: { collectionId_digest: { collectionId, digest: file.digest } },
        select: { status: true },
      });
      if (duplicate) {
        if (duplicate.status === "rejected") return { success: false, error: "Envie uma versão corrigida do PDF ou fale com o RH." };
        return { success: true };
      }

      // Limites compartilhados entre servidores, sem coletar e-mail, IP ou documento de identidade.
      const people = await tx.signatureRecipient.count({ where: { collectionId } });
      const waiting = await tx.signatureSubmission.count({ where: { collectionId, status: "waiting" } });
      if (!people || waiting >= people * 2 + 10) {
        return { success: false, error: "A fila de envios está cheia. Fale com o RH para liberar o envio." };
      }
      const recent = await tx.signatureSubmission.count({
        where: { collectionId, receivedAt: { gte: new Date(Date.now() - 15000) } },
      });
      if (recent >= 12) return { success: false, error: "Muitos envios ao mesmo tempo. Tente novamente em 15 segundos." };

      await tx.signatureSubmission.create({
        data: { collectionId, fileUrl, digest: file.digest, size: file.size },
        select: { id: true },
      });
      return { success: true };
    });
  } catch {
    return { success: false, error: "Não foi possível confirmar o envio. Tente de novo com o mesmo arquivo." };
  }
}
