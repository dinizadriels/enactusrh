import type { ProcessoAreaItem } from "./types";

export type AreaDraft = Omit<ProcessoAreaItem, "id"> & { id?: number };

export const areaIcons = {
  "fas fa-users": "Pessoas",
  "fas fa-hands-helping": "Impacto social",
  "fas fa-bullhorn": "Comunicação",
  "fas fa-coins": "Finanças",
  "fas fa-seedling": "Sustentabilidade",
  "fas fa-lightbulb": "Inovação",
  "fas fa-handshake": "Parcerias",
  "fas fa-laptop-code": "Tecnologia",
  "fas fa-briefcase": "Gestão",
  "fas fa-diagram-project": "Projetos",
};

export const areaTitleLimit = 80;
export const areaDescriptionLimit = 600;

export function areaName(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

export function areaErrors(draft: AreaDraft, others: { title: string }[]) {
  const title = areaName(draft.title);
  const collator = new Intl.Collator("pt-BR", { sensitivity: "base" });
  const description = draft.description.trim();
  const errors: Partial<Record<"title" | "description", string>> = {};
  if (!title) errors.title = "Informe o nome da área.";
  else if (title.length > areaTitleLimit) errors.title = "Use até " + areaTitleLimit + " caracteres.";
  else if (others.some(area => collator.compare(areaName(area.title), title) === 0)) {
    errors.title = "Já existe uma área com esse nome.";
  }
  if (!description) errors.description = "Descreva o que a equipe faz nessa área.";
  else if (description.length > areaDescriptionLimit) {
    errors.description = "Use até " + areaDescriptionLimit + " caracteres.";
  }
  return errors;
}
