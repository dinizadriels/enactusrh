import type { ApplicationStatus } from "@prisma/client";

export type PublicVacancy = { id: number; title: string; description: string; area: string };
export type VacancyFields = Omit<PublicVacancy, "id"> & { groupUrl: string };
export type VacancySummary = VacancyFields & {
  id: number;
  open: boolean;
  createdAt: string;
  pending: number;
  total: number;
};
export type ApplicationFields = {
  name: string;
  email: string;
  phone: string;
  course: string;
  motivation: string;
  consent: boolean;
};
export type ApplicationRecord = Omit<ApplicationFields, "consent"> & {
  id: number;
  vacancyId: number;
  status: ApplicationStatus;
  consentAt: string;
  reviewedAt: string | null;
  reviewer: string | null;
};

export function vacancyErrors({ title, description, area, groupUrl }: VacancyFields) {
  const errors: Partial<Record<keyof VacancyFields, string>> = {};
  if (title.trim().length < 3 || title.trim().length > 100) errors.title = "Use de 3 a 100 caracteres no título.";
  if (area.trim().length > 80) errors.area = "Use até 80 caracteres no nome da área.";
  if (description.trim().length < 10 || description.trim().length > 3000) {
    errors.description = "Descreva a vaga em 10 a 3.000 caracteres.";
  }
  const link = groupUrl.trim();
  if (link && (link.length > 500 || !/^https:\/\/chat\.whatsapp\.com\/[a-zA-Z0-9_-]+\/?(?:\?[^\s#]*)?$/.test(link))) {
    errors.groupUrl = "Use o link de convite do grupo, começando com https://chat.whatsapp.com/";
  }
  return errors;
}

export function localPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.length > 11 && digits.startsWith("55") ? digits.slice(2) : digits;
}

export function applicationErrors(fields: ApplicationFields) {
  const errors: Partial<Record<keyof ApplicationFields, string>> = {};
  const { name, email, phone, course, motivation, consent } = fields;
  if (name.trim().length < 2 || name.trim().length > 100) errors.name = "Informe seu nome com 2 a 100 caracteres.";
  if (email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = "Informe um e-mail válido.";
  }
  if (!/^(?:\+55\s*)?[\d()\s.-]{10,26}$/.test(phone.trim()) || !/^[1-9]\d{9,10}$/.test(localPhone(phone))) {
    errors.phone = "Informe o WhatsApp com DDD, por exemplo (19) 98888-7777.";
  }
  if (course.trim().length < 2 || course.trim().length > 120) errors.course = "Informe o nome do curso.";
  if (motivation.trim().length > 1000) errors.motivation = "Use até 1.000 caracteres.";
  if (!consent) errors.consent = "Confirme que leu como seus dados serão usados.";
  return errors;
}
