import "server-only";
import { prisma } from "@/lib/db";
import { publicMemberStatuses } from "./member-status";
import type { PublicVacancy } from "./recruitment";
import type { Comunicado, EventItem, ProcessoAreaItem } from "@/lib/types";

export interface PublicPortalData {
  members: { id: number; name: string; role: string; departmentName: string }[];
  comunicados: Comunicado[];
  events: EventItem[];
  processoAreas: ProcessoAreaItem[];
  vacancies: PublicVacancy[];
}

/** Public projection: only explicitly selected presentation fields, never dossiers or accounts. */
export async function getPublicPortalData(): Promise<PublicPortalData> {
  const [members, comunicados, events, processoAreas, vacancies] = await Promise.all([
    prisma.member.findMany({
      where: { status: { in: publicMemberStatuses } },
      select: { id: true, name: true, role: true, departmentName: true },
      orderBy: { name: "asc" },
    }),
    prisma.comunicado.findMany({
      select: { id: true, title: true, category: true, categoryName: true, date: true, priority: true, summary: true, content: true },
      orderBy: { id: "desc" },
    }),
    prisma.event.findMany({
      select: { id: true, title: true, day: true, month: true, year: true, timeLocation: true, tag: true, isUrgent: true, description: true },
      orderBy: { id: "asc" },
    }),
    prisma.processoArea.findMany({ select: { id: true, title: true, description: true, icon: true, order: true }, orderBy: [{ order: "asc" }, { id: "asc" }] }),
    prisma.vacancy.findMany({
      where: { open: true },
      select: { id: true, title: true, description: true, area: true },
      orderBy: { id: "desc" },
    }),
  ]);
  return {
    members,
    comunicados: comunicados.map(item => ({ ...item, category: item.category as Comunicado["category"], priority: item.priority as Comunicado["priority"], author: "RH Enactus", authorAvatar: "RH" })),
    events, processoAreas, vacancies,
  };
}
