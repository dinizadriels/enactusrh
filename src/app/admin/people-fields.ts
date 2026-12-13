import type { DepartmentType } from "@/lib/types";
export { memberStatuses as statuses } from "@/lib/types";

export const departments: Record<Exclude<DepartmentType, "todos">, string> = {
  diretoria: "Diretoria",
  financeiro: "Financeiro",
  marketing: "Marketing",
  orientadores: "Orientadores",
  projetos: "Projetos",
  rh: "Recursos Humanos",
};
export const avatarColors: Record<string, string> = {
  "": "Roxo",
  "accent-2": "Azul petróleo",
  "accent-3": "Dourado",
  "accent-4": "Verde",
};

export const personalFields = [
  { name: "raca", label: "Cor ou raça", choices: ["Branca", "Preta", "Parda", "Amarela", "Indígena"] },
  { name: "genero", label: "Gênero", choices: ["Cisgênero", "Transgênero", "Não-binário", "Agênero", "Gênero-fluido", "Bigênero"] },
  { name: "orientacaoSexual", label: "Orientação sexual", choices: ["Heterossexual", "Homossexual", "Bissexual", "Pansexual", "Assexual"] },
  { name: "deficiencia", label: "Pessoa com deficiência", choices: ["Sim", "Não"] },
] as const;
