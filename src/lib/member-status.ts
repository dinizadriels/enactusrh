import type { MemberStatus } from "./types";

// Compatibilidade de leitura. As fichas antigas conservam a mesma visibilidade no portal.
export const publicMemberStatuses = ["Ativo", "Trainee"];

export function memberStatus(value: string): MemberStatus {
  return publicMemberStatuses.includes(value) ? "Ativo" : "Desligado";
}
