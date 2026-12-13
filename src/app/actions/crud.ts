"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireStaffAccess } from "@/lib/staff-access";
import { areaErrors, areaIcons, areaName, type AreaDraft } from "@/lib/area-fields";
import { memberStatus } from "@/lib/member-status";
import { memberFieldLimits, parseMemberFields } from "@/lib/member-fields";
import { eventData, eventErrors, type EventFields } from "@/lib/event-fields";
import { listCollections } from "@/lib/signature-collections";
import {
  Member,
  DocumentItem,
  Comunicado,
  EventItem,
  RepositoryDocItem,
  ProcessoAreaItem,
  DepartmentType,
  memberStatuses,
  ComunicadoCategory,
  ComunicadoPriority,
} from "@/lib/types";

function revalidateAll() {
  try {
    revalidatePath("/", "page");
    revalidatePath("/admin", "page");
    revalidatePath("/", "layout");
  } catch (e) {
    console.error("Erro ao revalidar rotas:", e);
  }
}

function formatDateBR(dateStr?: string | null): string {
  if (!dateStr) return "";
  const s = dateStr.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    const parts = s.split("T")[0].split("-");
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  if (/^\d{8}$/.test(s)) {
    return `${s.slice(0, 2)}/${s.slice(2, 4)}/${s.slice(4)}`;
  }
  return s;
}

function formatRG(rg?: string | null): string {
  if (!rg) return "";
  const clean = rg.replace(/[^0-9Xx]/g, "").toUpperCase();
  if (clean.length === 9) {
    return `${clean.slice(0, 2)}.${clean.slice(2, 5)}.${clean.slice(5, 8)}-${clean.slice(8)}`;
  }
  return rg.trim();
}

function formatCPF(cpf?: string | null): string {
  if (!cpf) return "";
  const d = cpf.replace(/\D/g, "");
  if (d.length === 11) {
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
  }
  return cpf.trim();
}


// O painel carrega os PDFs de cada integrante somente ao abrir o anexo.
async function memberDocuments() {
  const rows = await prisma.$queryRaw<(DocumentItem & { memberId: number })[]>`
    SELECT d.id, d."memberId", d.name, d.type, d.date, d.size, s.id IS NOT NULL AS signed,
      CASE WHEN d."fileUrl" IS NULL OR d."fileUrl" = '' THEN NULL
           WHEN d."fileUrl" ~* '^https?://' THEN d."fileUrl"
           ELSE 'pdf:member:' || d.id END AS "fileUrl"
    FROM member_documents d LEFT JOIN signature_submissions s ON s."documentId" = d.id
    ORDER BY d.id DESC
  `;
  const index = new Map<number, DocumentItem[]>();
  for (const { memberId, ...row } of rows) {
    const list = index.get(memberId) ?? [];
    list.push({ ...row, fileUrl: row.fileUrl || undefined });
    index.set(memberId, list);
  }
  return index;
}

async function libraryDocuments(): Promise<RepositoryDocItem[]> {
  type Row = Omit<RepositoryDocItem, "updatedAt"> & { updatedAt: Date };
  const rows = await prisma.$queryRaw<Row[]>`
    SELECT id, title, description, meta, icon, "fileType", "linkUrl", "updatedAt",
      CASE WHEN "fileUrl" IS NULL OR "fileUrl" = '' THEN NULL
           WHEN "fileUrl" ~* '^https?://' THEN "fileUrl"
           ELSE 'pdf:library:' || id END AS "fileUrl"
    FROM repository_docs ORDER BY id
  `;
  return rows.map(row => ({ ...row, fileUrl: row.fileUrl || undefined, linkUrl: row.linkUrl || undefined,
    updatedAt: row.updatedAt.toISOString() }));
}

export async function getPdfAction(reference: string): Promise<string | null> {
  try {
    await requireStaffAccess();
    if (typeof reference !== "string") return null;
    const signature = /^pdf:(collection|submission):([a-z0-9]{12,40})$/.exec(reference);
    if (signature) {
      const where = { id: signature[2] };
      if (signature[1] === "collection") {
        const template = await prisma.signatureCollection.findUnique({ where, select: { fileUrl: true } });
        return template?.fileUrl ?? null;
      }
      const submission = await prisma.signatureSubmission.findUnique({
        where, select: { fileUrl: true, document: { select: { fileUrl: true } } },
      });
      return submission?.document?.fileUrl || submission?.fileUrl || null;
    }
    const match = /^pdf:(member|library):([1-9]\d{0,9})$/.exec(reference);
    if (!match || Number(match[2]) > 2147483647) return null;
    const query = { where: { id: Number(match[2]) }, select: { fileUrl: true } } as const;
    const attachment = match[1] === "member"
      ? await prisma.memberDocument.findUnique(query)
      : await prisma.repositoryDoc.findUnique(query);
    return attachment?.fileUrl || null;
  } catch {
    return null;
  }
}

// ============================================================
// CARREGAR DADOS DO PAINEL
// ============================================================
export async function getDatabaseDataAction() {
  try {
    await requireStaffAccess();
    const [
      dbMembers,
      dbComunicados,
      dbEvents,
      repositoryDocs,
      dbAreas,
      vacancies,
      documents,
      collections,
    ] = await Promise.all([
      prisma.member.findMany({
        orderBy: { id: "asc" },
      }),
      prisma.comunicado.findMany({
        orderBy: { id: "desc" },
      }),
      prisma.event.findMany({
        orderBy: { id: "asc" },
      }),
      libraryDocuments(),
      prisma.processoArea.findMany({
        orderBy: [{ order: "asc" }, { id: "asc" }],
      }),
      prisma.vacancy.findMany({
        select: {
          id: true, title: true, area: true, open: true,
          _count: { select: { applications: { where: { status: "PENDING" } } } },
        },
        orderBy: { id: "desc" },
      }),
      memberDocuments(),
      listCollections(),
    ]);

    // Mapear membros para o formato da interface
    const members: Member[] = dbMembers.map((m) => ({
      id: m.id,
      name: m.name,
      role: m.role,
      department: m.department as DepartmentType,
      departmentName: m.departmentName,
      course: m.course,
      semester: m.semester,
      entryDate: m.entryDate,
      collegeEntryDate: (m as any).collegeEntryDate || "",
      birthDate: formatDateBR((m as any).birthDate),
      rg: formatRG((m as any).rg),
      cpf: formatCPF((m as any).cpf),
      raca: (m as any).raca || "",
      genero: (m as any).genero || "",
      orientacaoSexual: (m as any).orientacaoSexual || "",
      deficiencia: (m as any).deficiencia || "",
      hobby: m.hobby,
      curiosity: m.curiosity,
      status: memberStatus(m.status),
      email: m.email,
      phone: m.phone,
      linkedin: m.linkedin,
      address: m.address,
      profession: m.profession,
      nationality: m.nationality,
      customFields: parseMemberFields(m.customFields) ?? [],
      avatarClass: m.avatarClass || undefined,
      documents: documents.get(m.id) ?? [],
    }));

    const comunicados: Comunicado[] = dbComunicados.map((c) => ({
      id: c.id,
      title: c.title,
      category: c.category as ComunicadoCategory,
      categoryName: c.categoryName,
      date: c.date,
      priority: c.priority as ComunicadoPriority,
      author: c.author,
      authorAvatar: c.authorAvatar,
      summary: c.summary,
      content: c.content,
    }));

    const events: EventItem[] = dbEvents.map((e) => ({
      id: e.id,
      title: e.title,
      day: e.day,
      month: e.month,
      year: e.year,
      timeLocation: e.timeLocation,
      tag: e.tag,
      isUrgent: e.isUrgent,
      description: e.description,
    }));

    const processoAreas: ProcessoAreaItem[] = dbAreas.map((a) => ({
      id: a.id,
      title: a.title,
      description: a.description,
      icon: a.icon,
      order: a.order,
    }));

    return {
      success: true,
      data: {
        members,
        comunicados,
        events,
        repositoryDocs,
        collections,
        processoAreas,
        vacancies: vacancies.map(({ _count, ...vacancy }) => ({ ...vacancy, pending: _count.applications })),
      },
    };
  } catch (error) {
    console.error("Erro ao buscar dados do PostgreSQL:", error);
    return { success: false, error: String(error) };
  }
}

// ============================================================
// CRUD INTEGRANTES / MEMBROS
// ============================================================
export async function saveMemberAction(memberData: Partial<Member> & { name: string; role: string }) {
  try {
    await requireStaffAccess();
    if (!memberData.name.trim() || !memberData.role.trim() || !memberData.department) {
      return { success: false, error: "Informe nome, cargo e área." };
    }
    if (memberData.status !== undefined && !memberStatuses.includes(memberData.status)) {
      return { success: false, error: "Escolha Ativo ou Desligado." };
    }
    for (const key of ["address", "profession", "nationality"] as const) {
      const value = memberData[key];
      if (value !== undefined && (typeof value !== "string" || value.length > memberFieldLimits[key] || value.includes("\0"))) {
        return { success: false, message: "Confira o endereço, a profissão e a nacionalidade." };
      }
    }
    const customFields = memberData.customFields === undefined ? undefined : parseMemberFields(memberData.customFields);
    if (customFields === null) {
      return { success: false, message: "Confira o nome e o conteúdo dos campos adicionais." };
    }
    const input = {
      name: memberData.name.trim(),
      role: memberData.role.trim(),
      department: memberData.department || "rh",
      departmentName: memberData.departmentName || "Recursos Humanos",
      course: memberData.course || "",
      semester: memberData.semester || "",
      entryDate: memberData.entryDate || "",
      collegeEntryDate: memberData.collegeEntryDate || "",
      // No Prisma, os campos omitidos mantêm o valor anterior na edição.
      birthDate: memberData.birthDate === undefined ? undefined : formatDateBR(memberData.birthDate),
      rg: memberData.rg === undefined ? undefined : formatRG(memberData.rg),
      cpf: memberData.cpf === undefined ? undefined : formatCPF(memberData.cpf),
      hobby: memberData.hobby || "",
      curiosity: memberData.curiosity || "",
      status: memberData.status,
      email: memberData.email || "",
      phone: memberData.phone || "",
      linkedin: memberData.linkedin || "",
      address: memberData.address?.trim(),
      profession: memberData.profession?.trim(),
      nationality: memberData.nationality?.trim(),
      customFields,
      avatarClass: memberData.avatarClass || null,
      raca: memberData.raca,
      genero: memberData.genero,
      orientacaoSexual: memberData.orientacaoSexual,
      deficiencia: memberData.deficiencia,
    };
    const { id: resultId } = memberData.id
      ? await prisma.member.update({ where: { id: memberData.id }, data: input, select: { id: true } })
      : await prisma.member.create({ data: input, select: { id: true } });

    revalidateAll();
    return { success: true, memberId: resultId };
  } catch (error) {
    // A mensagem completa do Prisma pode conter dados pessoais da ficha.
    console.error("Erro ao salvar integrante.", error instanceof Error ? error.name : "");
    return { success: false, message: "Não foi possível salvar a ficha. Tente novamente." };
  }
}

export async function deleteMemberAction(memberId: number) {
  try {
    await requireStaffAccess();
    const existing = await prisma.member.findUnique({
      where: { id: memberId },
    });
    if (existing) {
      await prisma.member.delete({
        where: { id: memberId },
      });
    }
    revalidateAll();
    return { success: true };
  } catch (error) {
    console.error("Erro ao deletar membro:", error);
    return { success: false, error: String(error) };
  }
}

// ============================================================
// CRUD DOCUMENTOS DE INTEGRANTES
// ============================================================
// Um arquivo já salvo é omitido durante a edição. A string vazia remove o anexo.
function attachmentError(fileUrl?: string) {
  if (!fileUrl) return;
  const prefix = "data:application/pdf;base64,";
  if (!fileUrl.startsWith(prefix)) return "Selecione um arquivo PDF.";
  const bytes = Buffer.from(fileUrl.slice(prefix.length), "base64");
  if (bytes.length > 5 * 1024 * 1024) return "O PDF ultrapassa 5 MB.";
  if (bytes.toString("ascii", 0, 5) !== "%PDF-") return "O arquivo não contém um PDF válido.";
}

export async function saveMemberDocumentAction(
  memberId: number,
  docData: { id?: number; name: string; type: string; date?: string; size?: string; fileUrl?: string }
) {
  try {
    await requireStaffAccess();
    const error = attachmentError(docData.fileUrl);
    if (error) return { success: false, error };
    if (!docData.id && !docData.fileUrl) return { success: false, error: "Selecione o PDF do documento." };
    let resultDoc;
    if (docData.id && docData.id < 1000000000) {
      // Atualizar existente
      resultDoc = await prisma.memberDocument.update({
        select: { id: true },
        where: { id: docData.id, memberId, signature: null },
        data: {
          name: docData.name,
          type: docData.type,
          ...(docData.date ? { date: docData.date } : {}),
          ...(docData.size !== undefined ? { size: docData.size } : {}),
          ...((docData as any).fileUrl !== undefined ? { fileUrl: docData.fileUrl } : {}),
        } as any,
      });
    } else {
      // Criar novo
      resultDoc = await prisma.memberDocument.create({
        select: { id: true },
        data: {
          memberId,
          name: docData.name,
          type: docData.type,
          date: docData.date || new Date().toLocaleDateString("pt-BR"),
          size: docData.size || "",
          ...((docData as any).fileUrl ? { fileUrl: docData.fileUrl } : {}),
        } as any,
      });
    }
    revalidateAll();
    return { success: true, doc: resultDoc };
  } catch (error) {
    console.error("Erro ao salvar documento do membro:", error);
    return { success: false, error: String(error) };
  }
}

export async function deleteMemberDocumentAction(docId: number) {
  try {
    await requireStaffAccess();
    await prisma.memberDocument.delete({
      where: { id: docId },
    });
    revalidateAll();
    return { success: true };
  } catch (error) {
    console.error("Erro ao excluir documento:", error);
    return { success: false, error: String(error) };
  }
}

// ============================================================
// CRUD COMUNICADOS
// ============================================================
export async function saveComunicadoAction(comData: Partial<Comunicado> & { title: string; content: string }) {
  try {
    await requireStaffAccess();
    let resultCom;
    if (comData.id && comData.id < 1000000000) {
      resultCom = await prisma.comunicado.update({
        where: { id: comData.id },
        data: {
          title: comData.title,
          category: comData.category || "geral",
          categoryName: comData.categoryName || "Geral",
          priority: comData.priority || "Normal",
          author: comData.author || "Diretoria de RH",
          authorAvatar: comData.authorAvatar || "RH",
          summary: comData.summary || "",
          content: comData.content,
          ...(comData.date ? { date: comData.date } : {}),
        },
      });
    } else {
      resultCom = await prisma.comunicado.create({
        data: {
          title: comData.title,
          category: comData.category || "geral",
          categoryName: comData.categoryName || "Geral",
          priority: comData.priority || "Normal",
          author: comData.author || "Diretoria de RH",
          authorAvatar: comData.authorAvatar || "RH",
          summary: comData.summary || "",
          content: comData.content,
          date: comData.date || new Date().toLocaleDateString("pt-BR"),
        },
      });
    }
    revalidateAll();
    return { success: true, comunicado: resultCom };
  } catch (error) {
    console.error("Erro ao salvar comunicado:", error);
    return { success: false, error: String(error) };
  }
}

export async function deleteComunicadoAction(comId: number) {
  try {
    await requireStaffAccess();
    const existing = await prisma.comunicado.findUnique({ where: { id: comId } });
    if (existing) {
      await prisma.comunicado.delete({
        where: { id: comId },
      });
    }
    revalidateAll();
    return { success: true };
  } catch (error) {
    console.error("Erro ao deletar comunicado:", error);
    return { success: false, error: String(error) };
  }
}

// ============================================================
// CRUD CRONOGRAMA / EVENTOS
// ============================================================
export async function saveEventAction(fields: EventFields, id?: number) {
  try {
    await requireStaffAccess();
    if (id !== undefined && (!Number.isInteger(id) || id < 1)) return { success: false, message: "Evento inválido." };
    const original = id ? await prisma.event.findUnique({ where: { id } }) : undefined;
    if (original === null) return { success: false, message: "Este evento já foi excluído." };
    if (typeof fields.isUrgent !== "boolean" || typeof fields.allDay !== "boolean" ||
        (fields.date !== null && typeof fields.date !== "string") ||
        [fields.title, fields.time, fields.location, fields.link, fields.tag, fields.description].some(field => typeof field !== "string")) {
      return { success: false, message: "Confira os dados do evento." };
    }
    const message = Object.values(eventErrors(fields, original))[0];
    if (message) return { success: false, message };
    const data = eventData(fields, original);
    const resultEvt = id
      ? await prisma.event.update({ where: { id }, data })
      : await prisma.event.create({ data });
    revalidateAll();
    return { success: true, event: resultEvt };
  } catch {
    return { success: false, message: "Não foi possível salvar o evento. Tente novamente." };
  }
}

export async function deleteEventAction(eventId: number) {
  try {
    await requireStaffAccess();
    const existing = await prisma.event.findUnique({ where: { id: eventId } });
    if (existing) {
      await prisma.event.delete({
        where: { id: eventId },
      });
    }
    revalidateAll();
    return { success: true };
  } catch (error) {
    console.error("Erro ao deletar evento:", error);
    return { success: false, error: String(error) };
  }
}

// ============================================================
// CRUD REPOSITÓRIO OFICIAL DE MODELOS / DOCUMENTOS DE RH
// ============================================================
export async function saveRepositoryDocAction(
  docData: Pick<RepositoryDocItem, "title" | "description" | "meta" | "fileUrl"> & { id?: number }
) {
  try {
    await requireStaffAccess();
    const { id, title, description, meta, fileUrl } = docData;
    if (!fileUrl && (!id || fileUrl !== undefined)) {
      return { success: false, error: "Selecione o PDF do documento." };
    }
    const error = attachmentError(fileUrl);
    if (error) return { success: false, error };

    // Editar os dados de um registro antigo não altera seu anexo nem seu endereço original.
    const data = {
      title, description, meta,
      ...(fileUrl ? { fileUrl, fileType: "PDF", icon: "fas fa-file-pdf" } : {}),
    };
    const resultDoc = id
      ? await prisma.repositoryDoc.update({ where: { id }, data, select: { id: true } })
      : await prisma.repositoryDoc.create({ data, select: { id: true } });
    revalidateAll();
    return { success: true, doc: resultDoc };
  } catch (error) {
    console.error("Erro ao salvar modelo oficial:", error);
    return { success: false, error: String(error) };
  }
}

export async function deleteRepositoryDocAction(docId: number) {
  try {
    await requireStaffAccess();
    if (!Number.isSafeInteger(docId) || docId < 1) return { success: false };
    await prisma.$transaction(async tx => {
      // Serializa com a criação de coletas. O vínculo é desfeito pela FK ao excluir a origem.
      await tx.$queryRaw`SELECT id FROM repository_docs WHERE id = ${docId} FOR UPDATE`;
      await tx.signatureCollection.updateMany({
        where: { sourceId: docId, closedAt: null }, data: { closedAt: new Date() },
      });
      await tx.repositoryDoc.deleteMany({ where: { id: docId } });
    });
    revalidateAll();
    return { success: true };
  } catch (error) {
    console.error("Erro ao deletar modelo oficial:", error);
    return { success: false, error: String(error) };
  }
}

// Áreas do processo seletivo
export async function saveProcessoAreaAction(draft: AreaDraft) {
  try {
    await requireStaffAccess();
    const { id, order, icon } = draft;
    if (typeof draft.title !== "string" || typeof draft.description !== "string" ||
        !Number.isInteger(order) || order < 1 || (id !== undefined && (!Number.isInteger(id) || id < 1)) ||
        !Object.hasOwn(areaIcons, icon)) {
      return { success: false, message: "Confira os dados da área." };
    }

    const result = await prisma.$transaction(async tx => {
      const areas = await tx.processoArea.findMany({
        select: { id: true, title: true, order: true },
        orderBy: [{ order: "asc" }, { id: "asc" }],
      });
      const others = areas.filter(area => area.id !== id);
      if (id !== undefined && others.length === areas.length) {
        return { success: false, message: "Esta área foi excluída. Atualize a página." };
      }
      const errors = areaErrors(draft, others);
      const message = errors.title || errors.description;
      if (message) return { success: false, message };

      // A posição é relativa à lista exibida, mesmo quando há lacunas na numeração antiga.
      const position = Math.min(order, others.length + 1);
      for (const [index, other] of others.entries()) {
        const next = index + 1 < position ? index + 1 : index + 2;
        if (next !== other.order) {
          await tx.processoArea.update({ where: { id: other.id }, data: { order: next } });
        }
      }
      const data = { title: areaName(draft.title), description: draft.description.trim(), icon, order: position };
      if (id !== undefined) await tx.processoArea.update({ where: { id }, data });
      else await tx.processoArea.create({ data });
      return { success: true };
    }, { isolationLevel: "Serializable" });
    if (result.success) revalidateAll();
    return result;
  } catch (error) {
    console.error("Erro ao salvar área do processo seletivo:", error);
    return { success: false, message: "Não foi possível salvar a área. Atualize a lista e tente novamente." };
  }
}

export async function deleteProcessoAreaAction(areaId: number) {
  try {
    await requireStaffAccess();
    const existing = await prisma.processoArea.findUnique({ where: { id: areaId } });
    if (existing) {
      await prisma.processoArea.delete({
        where: { id: areaId },
      });
    }
    revalidateAll();
    return { success: true };
  } catch (error) {
    console.error("Erro ao deletar área:", error);
    return { success: false, error: String(error) };
  }
}

