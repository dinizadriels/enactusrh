"use server";

import { randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { publicMemberStatuses } from "@/lib/member-status";
import { getStaffUser, requireStaffAccess } from "@/lib/staff-access";
import { inspectPdf, validDeadline } from "@/lib/signature-collections";

type Result = { success: boolean; id?: string; message?: string };
const fail = (message: string): Result => ({ success: false, message });
function refresh(result: Result) {
  if (result.success) revalidatePath("/admin");
  return result;
}

export async function createCollection(documentId: number, deadline: string, sourceVersion: string): Promise<Result> {
  await requireStaffAccess();
  if (!Number.isSafeInteger(documentId) || documentId < 1) return fail("Escolha um modelo da biblioteca.");
  if (!validDeadline(deadline)) return fail("Escolha uma data válida a partir de hoje ou deixe o prazo em branco.");

  const result = await prisma.$transaction(async tx => {
    // Criação e exclusão usam o mesmo bloqueio para nunca publicar um modelo já removido.
    await tx.$queryRaw`SELECT id FROM repository_docs WHERE id = ${documentId} FOR UPDATE`;
    const doc = await tx.repositoryDoc.findUnique({
      where: { id: documentId },
      select: { title: true, description: true, updatedAt: true, fileUrl: true },
    });
    if (!doc || doc.updatedAt.toISOString() !== sourceVersion) {
      return fail("O modelo mudou. Atualize a página e confira o PDF antes de publicar.");
    }
    const file = doc.fileUrl && inspectPdf(doc.fileUrl);
    if (!file || !doc.fileUrl) return fail("Escolha um documento da biblioteca com PDF válido de até 5 MB.");
    const people = await tx.member.findMany({
      where: { status: { in: publicMemberStatuses } }, select: { id: true },
    });
    if (!people.length) return fail("Cadastre os integrantes ativos antes de iniciar a coleta.");

    const collection = await tx.signatureCollection.create({
      data: {
        sourceId: documentId, code: randomBytes(18).toString("base64url"), deadline,
        title: doc.title, description: doc.description, fileUrl: doc.fileUrl, digest: file.digest,
        recipients: { createMany: { data: people.map(({ id }) => ({ memberId: id })) } },
      },
      select: { id: true },
    });
    return { success: true, id: collection.id };
  });
  return refresh(result);
}

export async function changeDeadline(id: string, deadline: string): Promise<Result> {
  await requireStaffAccess();
  if (typeof id !== "string" || !validDeadline(deadline)) return fail("Confira o prazo da coleta.");
  const result = await prisma.signatureCollection.updateMany({
    where: { id, closedAt: null, sourceId: { not: null } }, data: { deadline },
  });
  return refresh(result.count ? { success: true } : fail("Não é possível alterar uma coleta encerrada."));
}

export async function closeCollection(id: string): Promise<Result> {
  await requireStaffAccess();
  if (typeof id !== "string") return fail("Coleta indisponível.");
  const result = await prisma.signatureCollection.updateMany({
    where: { id, closedAt: null }, data: { closedAt: new Date() },
  });
  return refresh(result.count ? { success: true } : fail("A coleta já foi encerrada."));
}

export async function reviewSubmission(id: string, decision: { memberId: number } | { reason: string }): Promise<Result> {
  const staff = await getStaffUser();
  if (!staff || typeof id !== "string" || !decision || typeof decision !== "object") return fail("Envio indisponível.");
  const review = { reviewer: staff.name, reviewedAt: new Date() };
  const outdated = fail("Este envio já foi conferido ou removido. Atualize a lista.");

  if ("reason" in decision) {
    const reason = typeof decision.reason === "string" ? decision.reason.trim() : "";
    if (!reason || reason.length > 200) return fail("Informe o motivo da recusa em até 200 caracteres.");
    const result = await prisma.signatureSubmission.updateMany({
      where: { id, status: "waiting" },
      data: { ...review, status: "rejected", reason, fileUrl: null },
    });
    return refresh(result.count ? { success: true } : outdated);
  }

  const memberId = decision.memberId;
  if (!Number.isSafeInteger(memberId) || memberId <= 0) return fail("Escolha um integrante da coleta.");
  try {
    const result = await prisma.$transaction(async tx => {
      // A segunda conferência aguarda a primeira. A chave única também impede dois
      // envios distintos de serem aprovados para a mesma pessoa nesta coleta.
      await tx.$queryRaw`SELECT id FROM signature_submissions WHERE id = ${id} FOR UPDATE`;
      const submission = await tx.signatureSubmission.findUnique({
        where: { id },
        select: { status: true, fileUrl: true, size: true, collectionId: true, collection: { select: { title: true } } },
      });
      if (!submission?.fileUrl || submission.status !== "waiting") return outdated;
      const { collectionId } = submission;
      const eligible = await tx.signatureRecipient.findUnique({
        where: { collectionId_memberId: { collectionId, memberId } }, select: { memberId: true },
      });
      if (!eligible) return fail("O integrante não faz parte desta coleta.");
      const doc = await tx.memberDocument.create({
        data: {
          memberId, name: submission.collection.title, type: "Termo assinado",
          date: review.reviewedAt.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }),
          size: submission.size, fileUrl: submission.fileUrl,
        },
        select: { id: true },
      });
      await tx.signatureSubmission.update({
        where: { id },
        data: { ...review, status: "approved", memberId, documentId: doc.id, fileUrl: null },
        select: { id: true },
      });
      return { success: true };
    });
    return refresh(result);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return fail("Já existe uma assinatura validada para esse integrante nesta coleta.");
    }
    return fail("Não foi possível arquivar o envio. Atualize a coleta e tente de novo.");
  }
}
