import "server-only";
import { prisma } from "@/lib/db";
import type { Comunicado, EventItem, ProcessoAreaItem, ProcessoEtapaItem } from "@/lib/types";

export interface PublicPortalData {
  comunicados: Comunicado[];
  events: EventItem[];
  processoEtapas: ProcessoEtapaItem[];
  processoAreas: ProcessoAreaItem[];
}

/** Public projection. Never query account records, members or their dossiers here. */
export async function getPublicPortalData(): Promise<PublicPortalData> {
  const [comunicados, events, processoEtapas, processoAreas] = await Promise.all([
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
    comunicados: comunicados.map(item => ({ ...item, category: item.category as Comunicado["category"], priority: item.priority as Comunicado["priority"], author: "RH Enactus", authorAvatar: "RH" })),
    events, processoEtapas, processoAreas,
  };
}
