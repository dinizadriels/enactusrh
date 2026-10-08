import "server-only";
import { prisma } from "@/lib/db";
import type { Comunicado, EventItem, ProcessoAreaItem, ProcessoEtapaItem } from "@/lib/types";

export interface PublicPortalData {
  members: { id: number; name: string; role: string; departmentName: string }[];
  comunicados: Comunicado[];
  events: EventItem[];
  processoEtapas: ProcessoEtapaItem[];
  processoAreas: ProcessoAreaItem[];
}

/** Public projection: only explicitly selected presentation fields, never dossiers or accounts. */
export async function getPublicPortalData(): Promise<PublicPortalData> {
  const [members, comunicados, events, processoEtapas, processoAreas] = await Promise.all([
    prisma.member.findMany({
      where: { status: { in: ["Ativo", "Trainee"] } },
      select: { id: true, name: true, role: true, departmentName: true },
      orderBy: { name: "asc" },
    }),
    prisma.comunicado.findMany({
      select: { id: true, title: true, category: true, categoryName: true, date: true, priority: true, summary: true, content: true },
      orderBy: { id: "desc" },
    }),
    prisma.event.findMany({
      select: { id: true, title: true, day: true, month: true, timeLocation: true, tag: true, isUrgent: true, description: true },
      orderBy: { id: "asc" },
    }),
    prisma.processoEtapa.findMany({ select: { id: true, stepNumber: true, title: true, description: true, order: true }, orderBy: { order: "asc" } }),
    prisma.processoArea.findMany({ select: { id: true, title: true, description: true, icon: true, order: true }, orderBy: { order: "asc" } }),
  ]);
  return {
    members,
    comunicados: comunicados.map(item => ({ ...item, category: item.category as Comunicado["category"], priority: item.priority as Comunicado["priority"], author: "RH Enactus", authorAvatar: "RH" })),
    events, processoEtapas, processoAreas,
  };
}
