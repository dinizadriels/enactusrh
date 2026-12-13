export const sections = {
  inicio: "Visão geral",
  integrantes: "Pessoas",
  modelos: "Biblioteca",
  assinaturas: "Assinaturas",
  comunicados: "Comunicados",
  cronograma: "Agenda",
  processo: "Processo seletivo",
  contas: "Contas e acessos",
};

export type AdminTab = keyof typeof sections;

export function resolveTab(value: string | null | undefined, role: string): AdminTab {
  if (value === "pastas") return "integrantes";
  if (value === "pops") return "modelos";
  if (value === "contas" && role !== "admin") return "inicio";
  return typeof value === "string" && Object.hasOwn(sections, value) ? value as AdminTab : "inicio";
}

export function tabTitle(tab: AdminTab) {
  return tab === "inicio" ? "Painel de gestão" : sections[tab];
}

export function tabUrl(tab: AdminTab) {
  return tab === "inicio" ? "/admin" : `/admin?tab=${tab}`;
}
