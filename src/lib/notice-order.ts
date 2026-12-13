import type { Comunicado } from "./types";

type MuralItem = Pick<Comunicado, "date" | "priority" | "category">;

export function isUrgent(item: Pick<MuralItem, "priority" | "category">) {
  return item.priority === "Urgente" || item.category.startsWith("urgente");
}

function publicationDate(item: MuralItem) {
  const parts = item.date.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return parts ? Date.UTC(Number(parts[3]), Number(parts[2]) - 1, Number(parts[1])) : 0;
}

// O portal e o editor recebem os avisos por ID decrescente, inclusive nos empates de data.
export function muralOrder<T extends MuralItem>(items: T[]) {
  const sorted = [...items].sort((a, b) => publicationDate(b) - publicationDate(a));
  const featured = sorted.findIndex(isUrgent);
  if (featured > 0) sorted.unshift(...sorted.splice(featured, 1));
  return sorted;
}
