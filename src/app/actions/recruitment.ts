"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getStaffUser } from "@/lib/staff-access";
import {
  applicationErrors, localPhone, vacancyErrors, type ApplicationRecord, type VacancySummary,
} from "@/lib/recruitment";

type Failure = { success: false; message: string };
type Result<T> = { success: true; data: T } | Failure;
const denied: Failure = { success: false, message: "Entre com sua conta do RH para continuar." };
const unavailable: Failure = { success: false, message: "Esta vaga não está recebendo inscrições." };

function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function validId(id: number) {
  return Number.isInteger(id) && id > 0 && id <= 2147483647;
}

// A inscrição é pública. Nunca devolver identificadores, contatos ou o resultado da análise.
export async function submitApplicationAction(form: FormData): Promise<{ success: true } | Failure> {
  try {
    const vacancyId = Number(field(form, "vacancyId"));
    if (!validId(vacancyId)) return unavailable;
    const values = {
      name: field(form, "name"), email: field(form, "email").toLowerCase(),
      phone: field(form, "phone"), course: field(form, "course"), motivation: field(form, "motivation"),
    };
    const errors = applicationErrors({ ...values, consent: form.get("consent") === "on" });
    const message = Object.values(errors)[0];
    if (message) return { success: false, message };

    const accepted = await prisma.$transaction(async tx => {
      // Serializa o encerramento da vaga com inscrições em andamento.
      const rows = await tx.$queryRaw<{ id: number }[]>`
        SELECT id FROM vacancies WHERE id = ${vacancyId} AND open FOR SHARE
      `;
      if (!rows.length) return false;
      await tx.recruitmentApplication.createMany({
        data: [{ ...values, phone: localPhone(values.phone), vacancyId }],
        skipDuplicates: true,
      });
      return true;
    });
    return accepted ? { success: true } : unavailable;
  } catch {
    return { success: false, message: "Não foi possível confirmar a inscrição. Tente novamente." };
  }
}

const vacancySelect = {
  id: true, title: true, area: true, description: true, open: true, createdAt: true, groupUrl: true,
} as const;

const applicationSelect = {
  id: true, vacancyId: true, name: true, email: true, phone: true, course: true, motivation: true,
  status: true, consentAt: true, reviewedAt: true, reviewer: { select: { name: true } },
} as const;

function applicationRecord(row: Omit<ApplicationRecord, "consentAt" | "reviewedAt" | "reviewer"> & {
  consentAt: Date; reviewedAt: Date | null; reviewer: { name: string } | null;
}): ApplicationRecord {
  return {
    ...row, consentAt: row.consentAt.toISOString(), reviewedAt: row.reviewedAt?.toISOString() ?? null,
    reviewer: row.reviewer?.name ?? null,
  };
}

// Dados pessoais e links de grupo são carregados somente ao abrir o processo seletivo no painel.
export async function getRecruitmentAction(): Promise<Result<{ vacancies: VacancySummary[]; applications: ApplicationRecord[] }>> {
  try {
    if (!await getStaffUser()) return denied;
    const rows = await prisma.vacancy.findMany({
      select: { ...vacancySelect, applications: { select: applicationSelect } },
      orderBy: [{ open: "desc" }, { id: "desc" }],
    });
    const vacancies = rows.map(({ applications, ...vacancy }) => ({
      ...vacancy, createdAt: vacancy.createdAt.toISOString(), total: applications.length,
      pending: applications.filter(item => item.status === "PENDING").length,
    }));
    const applications = rows.flatMap(vacancy => vacancy.applications.map(applicationRecord))
      .sort((a, b) => b.id - a.id);
    return { success: true, data: { vacancies, applications } };
  } catch {
    return { success: false, message: "Não foi possível carregar as vagas e as inscrições." };
  }
}

export async function saveVacancyAction(form: FormData): Promise<Result<VacancySummary>> {
  try {
    if (!await getStaffUser()) return denied;
    const id = Number(field(form, "id"));
    if (form.has("id") && !validId(id)) return { success: false, message: "Vaga inválida." };
    const data = {
      title: field(form, "title"), area: field(form, "area"), description: field(form, "description"),
      groupUrl: field(form, "groupUrl"), open: form.get("open") === "on",
    };
    const message = Object.values(vacancyErrors(data))[0];
    if (message) return { success: false, message };
    const select = { ...vacancySelect, _count: { select: { applications: true } } };
    const result = await prisma.$transaction(async tx => {
      const { _count, ...vacancy } = id
        ? await tx.vacancy.update({ where: { id }, data, select })
        : await tx.vacancy.create({ data, select });
      const pending = await tx.recruitmentApplication.count({ where: { vacancyId: vacancy.id, status: "PENDING" } });
      return { ...vacancy, createdAt: vacancy.createdAt.toISOString(), total: _count.applications, pending };
    });
    revalidatePath("/");
    revalidatePath("/admin");
    return { success: true, data: result };
  } catch {
    return { success: false, message: "Não foi possível salvar a vaga. Confira os dados e tente de novo." };
  }
}

export async function reviewApplicationAction(
  id: number, previous: ApplicationRecord["status"], status: ApplicationRecord["status"],
): Promise<Result<ApplicationRecord>> {
  try {
    const staff = await getStaffUser();
    if (!staff) return denied;
    const statuses = ["PENDING", "APPROVED", "DECLINED"];
    if (!validId(id) || !statuses.includes(previous) || !statuses.includes(status) || previous === status) {
      return { success: false, message: "Selecione uma decisão válida." };
    }
    const result = await prisma.$transaction(async tx => {
      const change = await tx.recruitmentApplication.updateMany({
        where: { id, status: previous },
        data: {
          status, reviewedAt: status === "PENDING" ? null : new Date(),
          reviewerId: status === "PENDING" ? null : staff.id,
        },
      });
      if (!change.count) return null;
      return tx.recruitmentApplication.findUniqueOrThrow({ where: { id }, select: applicationSelect });
    });
    if (!result) return { success: false, message: "A inscrição mudou. Atualize a lista antes de decidir." };
    revalidatePath("/admin");
    return { success: true, data: applicationRecord(result) };
  } catch {
    return { success: false, message: "Não foi possível registrar a decisão. Tente novamente." };
  }
}
