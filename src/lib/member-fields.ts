const fixedLabels = {
  team: ["Nome completo", "Cargo ou função", "Área", "Situação", "Entrada no time", "Avatar no painel"],
  contact: ["E-mail", "Telefone ou WhatsApp", "LinkedIn", "Endereço"],
  study: ["Curso de graduação", "Semestre ou período", "Ingresso na faculdade", "Profissão", "Interesses", "Curiosidade ou ponto forte"],
  private: ["Nascimento", "Nacionalidade", "RG", "CPF", "Cor ou raça", "Gênero", "Orientação sexual", "Pessoa com deficiência"],
};

export type MemberTab = keyof typeof fixedLabels;
export type MemberCustomField = { tab: MemberTab; label: string; value: string };
export const memberFieldLimits = { address: 400, profession: 120, nationality: 100, label: 80, value: 2000, perTab: 50 };

function labelKey(label: string) {
  return label.trim().replace(/\s+/g, " ").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

export function memberFieldErrors(fields: MemberCustomField[]) {
  const names = new Map<MemberTab, Set<string>>();
  return fields.map(({ tab, label, value }) => {
    const errors: { label?: string; value?: string } = {};
    const used = names.get(tab) ?? new Set<string>();
    const key = labelKey(label);
    if (!key) errors.label = "Informe o nome do campo.";
    else if (label.length > memberFieldLimits.label) errors.label = "Use até 80 caracteres.";
    else if (used.has(key) || fixedLabels[tab].some(name => labelKey(name) === key)) errors.label = "Já existe um campo com esse nome nesta aba.";
    else if (used.size >= memberFieldLimits.perTab) errors.label = "Limite de campos atingido nesta aba.";
    used.add(key);
    names.set(tab, used);
    if (!value.trim()) errors.value = "Informe o conteúdo.";
    else if (value.length > memberFieldLimits.value) errors.value = "Use até 2.000 caracteres.";
    return errors;
  });
}

export function parseMemberFields(input: unknown): MemberCustomField[] | null {
  if (!Array.isArray(input) || input.length > memberFieldLimits.perTab * Object.keys(fixedLabels).length) return null;
  const fields: MemberCustomField[] = [];
  for (const row of input) {
    if (!row || typeof row.tab !== "string" || !Object.hasOwn(fixedLabels, row.tab) ||
      typeof row.label !== "string" || typeof row.value !== "string" ||
      row.label.length > memberFieldLimits.label || row.value.length > memberFieldLimits.value ||
      row.label.includes("\0") || row.value.includes("\0")) return null;
    fields.push({ tab: row.tab, label: row.label, value: row.value });
  }
  if (memberFieldErrors(fields).some(error => error.label || error.value)) return null;
  return fields.map(({ tab, label, value }) => ({ tab, label: label.trim().replace(/\s+/g, " "), value: value.trim() }));
}
