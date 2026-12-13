export const accountProfiles = {
  rh: {
    label: "Equipe de RH",
    detail: "Gerencia pessoas, documentos, assinaturas e publicações.",
  },
  admin: {
    label: "Administrador",
    detail: "Tem o mesmo acesso do RH e pode ver e criar contas.",
  },
} as const;

export type AccountRole = keyof typeof accountProfiles;
export type AccountFields = { name: string; email: string; password: string };

export function accountFieldErrors({ name, email, password }: AccountFields) {
  const errors: Partial<Record<keyof AccountFields, string>> = {};
  if (name.trim().length < 2 || name.trim().length > 100) {
    errors.name = "Informe um nome entre 2 e 100 caracteres.";
  }
  if (email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = "Informe um e-mail válido.";
  }
  if (!password) {
    errors.password = "Digite ou gere uma senha.";
  } else if (password.trim().length < 8) {
    errors.password = "Use pelo menos 8 caracteres.";
  } else if (new TextEncoder().encode(password).length > 72) {
    errors.password = "A senha está muito longa. Escolha uma senha mais curta.";
  }
  return errors;
}
