"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireStaffAccess } from "@/lib/staff-access";
import {
  Member,
  DocumentItem,
  FeedbackItem,
  AttendanceInfo,
  Comunicado,
  EventItem,
  POPItem,
  RepositoryDocItem,
  ProcessoEtapaItem,
  ProcessoAreaItem,
  DepartmentType,
  MemberStatus,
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


// ============================================================
// CARREGAR DADOS COMPLETOS DO BANCO POSTGRESQL
// ============================================================
export async function getDatabaseDataAction() {
  try {
    await requireStaffAccess();
    const [
      dbMembers,
      dbComunicados,
      dbEvents,
      dbPops,
      dbRepoDocs,
      dbEtapas,
      dbAreas,
    ] = await Promise.all([
      prisma.member.findMany({
        include: {
          documents: true,
          feedbacks: true,
          attendance: true,
        },
        orderBy: { id: "asc" },
      }),
      prisma.comunicado.findMany({
        orderBy: { id: "desc" },
      }),
      prisma.event.findMany({
        orderBy: { id: "asc" },
      }),
      prisma.pOP.findMany({
        orderBy: { code: "asc" },
      }),
      prisma.repositoryDoc.findMany({
        orderBy: { id: "asc" },
      }),
      prisma.processoEtapa.findMany({
        orderBy: { order: "asc" },
      }),
      prisma.processoArea.findMany({
        orderBy: { order: "asc" },
      }),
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
      status: m.status as MemberStatus,
      email: m.email,
      phone: m.phone,
      linkedin: m.linkedin,
      avatarClass: m.avatarClass || undefined,
      documents: m.documents.map((d: any) => ({
        id: d.id,
        name: d.name,
        type: d.type,
        date: d.date,
        size: d.size,
        fileUrl: d.fileUrl || undefined,
      })),
      feedbacks: m.feedbacks.map((f) => ({
        id: f.id,
        date: f.date,
        author: f.author,
        text: f.text,
      })),
      attendance: m.attendance
        ? {
            percentage: m.attendance.percentage,
            present: m.attendance.present,
            total: m.attendance.total,
            courses: (m.attendance as any).courses ?? 0,
            notes: m.attendance.notes,
          }
        : {
            percentage: "100%",
            present: 12,
            total: 12,
            courses: 0,
            notes: "Frequência regular.",
          },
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
      timeLocation: e.timeLocation,
      tag: e.tag,
      isUrgent: e.isUrgent,
      description: e.description,
    }));

    const pops: POPItem[] = dbPops.map((p) => ({
      id: p.id,
      code: p.code,
      title: p.title,
      responsible: p.responsible,
      objective: p.objective,
      steps: p.steps,
      documents: p.documents,
    }));

    const repositoryDocs: RepositoryDocItem[] = dbRepoDocs.map((d: any) => ({
      id: d.id,
      title: d.title,
      description: d.description,
      meta: d.meta,
      icon: d.icon,
      fileType: d.fileType,
      fileUrl: d.fileUrl || undefined,
      linkUrl: d.linkUrl || undefined,
    }));

    const processoEtapas: ProcessoEtapaItem[] = dbEtapas.map((e) => ({
      id: e.id,
      stepNumber: e.stepNumber,
      title: e.title,
      description: e.description,
      order: e.order,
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
        pops,
        repoDocs: repositoryDocs,
        repositoryDocs,
        processoEtapas,
        processoAreas,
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
    let resultId: number;
    let existing = null;
    if (memberData.id && memberData.id < 1000000000) {
      existing = await prisma.member.findUnique({ where: { id: memberData.id } });
    }

    if (existing) {
      // Atualizar existente
      const updated = await prisma.member.update({
        where: { id: memberData.id },
        data: {
          name: memberData.name,
          role: memberData.role,
          department: memberData.department || "rh",
          departmentName: memberData.departmentName || "Recursos Humanos",
          course: memberData.course || "",
          semester: memberData.semester || "",
          entryDate: memberData.entryDate || "",
          collegeEntryDate: memberData.collegeEntryDate || "",
          birthDate: formatDateBR(memberData.birthDate),
          rg: formatRG(memberData.rg),
          cpf: formatCPF(memberData.cpf),
          hobby: memberData.hobby || "",
          curiosity: memberData.curiosity || "",
          status: memberData.status || "Ativo",
          email: memberData.email || "",
          phone: memberData.phone || "",
          linkedin: memberData.linkedin || "",
          avatarClass: memberData.avatarClass || null,
          raca: memberData.raca || "",
          genero: memberData.genero || "",
          orientacaoSexual: memberData.orientacaoSexual || "",
          deficiencia: memberData.deficiencia || "",
        } as any,
      });
      resultId = updated.id;
    } else {
      // Criar novo
      const created = await prisma.member.create({
        data: {
          name: memberData.name,
          role: memberData.role,
          department: memberData.department || "rh",
          departmentName: memberData.departmentName || "Recursos Humanos",
          course: memberData.course || "UniMetrocamp",
          semester: memberData.semester || "1º Semestre",
          entryDate: memberData.entryDate || "2026",
          collegeEntryDate: memberData.collegeEntryDate || "",
          birthDate: formatDateBR(memberData.birthDate),
          rg: formatRG(memberData.rg),
          cpf: formatCPF(memberData.cpf),
          raca: memberData.raca || "",
          genero: memberData.genero || "",
          orientacaoSexual: memberData.orientacaoSexual || "",
          deficiencia: memberData.deficiencia || "",
          hobby: memberData.hobby || "",
          curiosity: memberData.curiosity || "",
          status: memberData.status || "Ativo",
          email: memberData.email || "",
          phone: memberData.phone || "",
          linkedin: memberData.linkedin || "",
          avatarClass: memberData.avatarClass || "bg-amber-500 text-white",
          attendance: {
            create: {
              percentage: "100%",
              present: 12,
              total: 12,
              notes: "Novo integrante cadastrado.",
            },
          },
        } as any,
      });
      resultId = created.id;
    }

    // Persistir dados de diversidade diretamente na tabela Postgres
    try {
      await prisma.$executeRawUnsafe(
        `UPDATE "members" SET "raca" = $1, "genero" = $2, "orientacaoSexual" = $3, "deficiencia" = $4 WHERE "id" = $5`,
        memberData.raca || "",
        memberData.genero || "",
        memberData.orientacaoSexual || "",
        memberData.deficiencia || "",
        resultId
      );
    } catch (sqlErr) {
      console.warn("Aviso ao sincronizar campos adicionais:", sqlErr);
    }

    revalidateAll();
    return { success: true, memberId: resultId };
  } catch (error) {
    console.error("Erro ao salvar membro:", error);
    return { success: false, error: String(error) };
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
// CRUD DOCUMENTOS DE INTEGRANTES (DOSSIÊ)
// ============================================================
export async function saveMemberDocumentAction(
  memberId: number,
  docData: { id?: number; name: string; type: string; date?: string; size?: string; fileUrl?: string }
) {
  try {
    await requireStaffAccess();
    let resultDoc;
    if (docData.id && docData.id < 1000000000) {
      // Atualizar existente
      resultDoc = await prisma.memberDocument.update({
        where: { id: docData.id },
        data: {
          name: docData.name,
          type: docData.type,
          ...(docData.date ? { date: docData.date } : {}),
          ...(docData.size ? { size: docData.size } : {}),
          ...((docData as any).fileUrl !== undefined ? { fileUrl: docData.fileUrl } : {}),
        } as any,
      });
    } else {
      // Criar novo
      resultDoc = await prisma.memberDocument.create({
        data: {
          memberId,
          name: docData.name,
          type: docData.type,
          date: docData.date || new Date().toLocaleDateString("pt-BR"),
          size: docData.size || "240 KB",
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
// CRUD FEEDBACKS DE INTEGRANTES (DOSSIÊ)
// ============================================================
export async function saveMemberFeedbackAction(
  memberId: number,
  fbData: { id?: number; author: string; text: string; date?: string }
) {
  try {
    await requireStaffAccess();
    let resultFb;
    if (fbData.id && fbData.id < 1000000000) {
      resultFb = await prisma.memberFeedback.update({
        where: { id: fbData.id },
        data: {
          author: fbData.author,
          text: fbData.text,
          ...(fbData.date ? { date: fbData.date } : {}),
        },
      });
    } else {
      resultFb = await prisma.memberFeedback.create({
        data: {
          memberId,
          author: fbData.author,
          text: fbData.text,
          date: fbData.date || new Date().toLocaleDateString("pt-BR"),
        },
      });
    }
    revalidateAll();
    return { success: true, feedback: resultFb };
  } catch (error) {
    console.error("Erro ao salvar feedback:", error);
    return { success: false, error: String(error) };
  }
}

export async function deleteMemberFeedbackAction(feedbackId: number) {
  try {
    await requireStaffAccess();
    await prisma.memberFeedback.delete({
      where: { id: feedbackId },
    });
    revalidateAll();
    return { success: true };
  } catch (error) {
    console.error("Erro ao excluir feedback:", error);
    return { success: false, error: String(error) };
  }
}

// ============================================================
// CRUD PRESENÇA / ASSIDUIDADE
// ============================================================
export async function saveMemberAttendanceAction(
  memberId: number,
  attData: { present: number; total: number; courses?: number; percentage: string; notes?: string }
) {
  try {
    await requireStaffAccess();
    const updated = await prisma.memberAttendance.upsert({
      where: { memberId },
      update: {
        present: attData.present,
        total: attData.total,
        courses: Number(attData.courses || 0),
        percentage: attData.percentage,
        notes: attData.notes || "",
      } as any,
      create: {
        memberId,
        present: attData.present,
        total: attData.total,
        courses: Number(attData.courses || 0),
        percentage: attData.percentage,
        notes: attData.notes || "",
      } as any,
    });
    revalidateAll();
    return { success: true, attendance: updated };
  } catch (error) {
    console.error("Erro ao salvar assiduidade:", error);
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
export async function saveEventAction(eventData: Partial<EventItem> & { title: string }) {
  try {
    await requireStaffAccess();
    let resultEvt;
    if (eventData.id && eventData.id < 1000000000) {
      resultEvt = await prisma.event.update({
        where: { id: eventData.id },
        data: {
          title: eventData.title,
          day: eventData.day || "15",
          month: eventData.month || "Out",
          timeLocation: eventData.timeLocation || "19h30 • Online",
          tag: eventData.tag || "RH",
          isUrgent: eventData.isUrgent || false,
          description: eventData.description || "",
        },
      });
    } else {
      resultEvt = await prisma.event.create({
        data: {
          title: eventData.title,
          day: eventData.day || "15",
          month: eventData.month || "Out",
          timeLocation: eventData.timeLocation || "19h30 • Online",
          tag: eventData.tag || "RH",
          isUrgent: eventData.isUrgent || false,
          description: eventData.description || "",
        },
      });
    }
    revalidateAll();
    return { success: true, event: resultEvt };
  } catch (error) {
    console.error("Erro ao salvar evento:", error);
    return { success: false, error: String(error) };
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
// CRUD POPS
// ============================================================
export async function savePopAction(popData: Partial<POPItem> & { code: string; title: string }) {
  try {
    await requireStaffAccess();
    let resultPop;
    const existing = await prisma.pOP.findUnique({
      where: { code: popData.code },
    });

    if (existing) {
      resultPop = await prisma.pOP.update({
        where: { code: popData.code },
        data: {
          title: popData.title,
          responsible: popData.responsible || "Diretoria de RH",
          objective: popData.objective || "",
          steps: popData.steps || [],
          documents: popData.documents || "",
        },
      });
    } else {
      resultPop = await prisma.pOP.create({
        data: {
          code: popData.code,
          title: popData.title,
          responsible: popData.responsible || "Diretoria de RH",
          objective: popData.objective || "",
          steps: popData.steps || [],
          documents: popData.documents || "",
        },
      });
    }
    revalidateAll();
    return { success: true, pop: resultPop };
  } catch (error) {
    console.error("Erro ao salvar POP:", error);
    return { success: false, error: String(error) };
  }
}

export async function deletePopAction(popId: number) {
  try {
    await requireStaffAccess();
    const existing = await prisma.pOP.findUnique({ where: { id: popId } });
    if (existing) {
      await prisma.pOP.delete({
        where: { id: popId },
      });
    }
    revalidateAll();
    return { success: true };
  } catch (error) {
    console.error("Erro ao deletar POP:", error);
    return { success: false, error: String(error) };
  }
}

// ============================================================
// CRUD REPOSITÓRIO OFICIAL DE MODELOS / DOCUMENTOS DE RH
// ============================================================
export async function saveRepositoryDocAction(docData: Partial<RepositoryDocItem> & { title: string }) {
  try {
    await requireStaffAccess();
    let resultDoc;
    if (docData.id && docData.id < 1000000000) {
      resultDoc = await prisma.repositoryDoc.update({
        where: { id: docData.id },
        data: {
          title: docData.title,
          description: docData.description || "",
          meta: docData.meta || "PDF • Informativo",
          icon: docData.icon || "fas fa-file-pdf",
          fileType: docData.fileType || "PDF",
          ...((docData as any).fileUrl !== undefined ? { fileUrl: docData.fileUrl } : {}),
          ...((docData as any).linkUrl !== undefined ? { linkUrl: docData.linkUrl } : {}),
        } as any,
      });
    } else {
      resultDoc = await prisma.repositoryDoc.create({
        data: {
          title: docData.title,
          description: docData.description || "",
          meta: docData.meta || "PDF • Informativo",
          icon: docData.icon || "fas fa-file-pdf",
          fileType: docData.fileType || "PDF",
          ...((docData as any).fileUrl ? { fileUrl: docData.fileUrl } : {}),
          ...((docData as any).linkUrl ? { linkUrl: docData.linkUrl } : {}),
        } as any,
      });
    }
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
    const existing = await prisma.repositoryDoc.findUnique({ where: { id: docId } });
    if (existing) {
      await prisma.repositoryDoc.delete({
        where: { id: docId },
      });
    }
    revalidateAll();
    return { success: true };
  } catch (error) {
    console.error("Erro ao deletar modelo oficial:", error);
    return { success: false, error: String(error) };
  }
}

// ============================================================
// CRUD PROCESSO SELETIVO (ETAPAS E ÁREAS)
// ============================================================
export async function saveProcessoEtapaAction(etapaData: Partial<ProcessoEtapaItem> & { title: string }) {
  try {
    await requireStaffAccess();
    let resultEtapa;
    if (etapaData.id && etapaData.id < 1000000000) {
      resultEtapa = await prisma.processoEtapa.update({
        where: { id: etapaData.id },
        data: {
          stepNumber: etapaData.stepNumber || "01",
          title: etapaData.title,
          description: etapaData.description || "",
          order: etapaData.order || 1,
        },
      });
    } else {
      resultEtapa = await prisma.processoEtapa.create({
        data: {
          stepNumber: etapaData.stepNumber || "01",
          title: etapaData.title,
          description: etapaData.description || "",
          order: etapaData.order || 1,
        },
      });
    }
    revalidateAll();
    return { success: true, etapa: resultEtapa };
  } catch (error) {
    console.error("Erro ao salvar etapa do processo seletivo:", error);
    return { success: false, error: String(error) };
  }
}

export async function deleteProcessoEtapaAction(etapaId: number) {
  try {
    await requireStaffAccess();
    const existing = await prisma.processoEtapa.findUnique({ where: { id: etapaId } });
    if (existing) {
      await prisma.processoEtapa.delete({
        where: { id: etapaId },
      });
    }
    revalidateAll();
    return { success: true };
  } catch (error) {
    console.error("Erro ao deletar etapa:", error);
    return { success: false, error: String(error) };
  }
}

export async function saveProcessoAreaAction(areaData: Partial<ProcessoAreaItem> & { title: string }) {
  try {
    await requireStaffAccess();
    let resultArea;
    if (areaData.id && areaData.id < 1000000000) {
      resultArea = await prisma.processoArea.update({
        where: { id: areaData.id },
        data: {
          title: areaData.title,
          description: areaData.description || "",
          icon: areaData.icon || "fas fa-users",
          order: areaData.order || 1,
        },
      });
    } else {
      resultArea = await prisma.processoArea.create({
        data: {
          title: areaData.title,
          description: areaData.description || "",
          icon: areaData.icon || "fas fa-users",
          order: areaData.order || 1,
        },
      });
    }
    revalidateAll();
    return { success: true, area: resultArea };
  } catch (error) {
    console.error("Erro ao salvar área do processo seletivo:", error);
    return { success: false, error: String(error) };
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

