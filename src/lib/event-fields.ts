import type { EventItem } from "./types";

export const eventMonths = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const weekdays = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const pad = (n: number | string) => String(n).padStart(2, "0");

export function eventMonthName(value: string) {
  const prefix = value.trim().slice(0, 3).toLowerCase();
  return eventMonths.find(name => name.slice(0, 3).toLowerCase() === prefix) ?? value;
}

export function calendarCaption(day: string, month: string, year: number) {
  const index = eventMonths.indexOf(eventMonthName(month));
  if (index < 0 || !Number(day)) return String(year);
  const date = new Date(Date.UTC(year, index, Number(day)));
  return weekdays[date.getUTCDay()] + " · " + year;
}

export type EventDraft = Omit<EventItem, "id"> & { id?: number };
export type EventFields = Pick<EventDraft, "title" | "description" | "tag" | "isUrgent"> & {
  date: string | null; // null mantém uma data antiga sem ano.
  time: string;
  allDay: boolean;
  location: string;
  link: string;
};

export function dateParts(value: string) {
  if (!/^[1-9]\d{3}-\d\d-\d\d$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.toISOString().slice(0, 10) !== value) return null;
  return { year, month: eventMonths[month - 1].slice(0, 3), day: pad(day) };
}

// O portal e as fichas antigas usam o formato "19h30 • Sala 2 • https://…".
export function splitEventDetails(text: string) {
  const link = text.match(/https?:\/\/\S+/i)?.[0] ?? "";
  const rest = text.replace(link, "").trim().replace(/\s*•\s*$/, "");
  const match = /^(?:([01]?\d|2[0-3])(?:h([0-5]\d)?|:([0-5]\d))|dia inteiro)(?:\s*•\s*|\s+|$)/i.exec(rest);
  const allDay = Boolean(match && !match[1]);
  const time = match?.[1] ? pad(match[1]) + ":" + (match[2] || match[3] || "00") : "";
  const location = rest.slice(match?.[0].length ?? 0).trim();
  return { time, allDay, location, link };
}

export function eventFields(item: EventDraft): EventFields {
  const month = eventMonths.indexOf(eventMonthName(item.month)) + 1;
  const date = item.year && item.day && month ? item.year + "-" + pad(month) + "-" + pad(item.day) : "";
  return {
    title: item.title, tag: item.tag, description: item.description, isUrgent: item.isUrgent,
    date: item.id && !item.year ? null : date,
    ...splitEventDetails(item.timeLocation),
  };
}

export function eventTime(fields: EventFields) {
  return fields.allDay ? "Dia inteiro" : fields.time.replace(":", "h");
}

function validLink(value: string) {
  if (!/^https?:\/\/\S+$/i.test(value)) return false;
  try {
    const url = new URL(value);
    return !!url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function eventErrors(fields: EventFields, original?: EventDraft) {
  const errors: Partial<Record<keyof EventFields, string>> = {};
  const legacy = original?.id ? eventFields(original) : null;
  if (!fields.title.trim()) errors.title = "Informe o título do evento.";
  if (fields.date === null ? legacy?.date !== null : !dateParts(fields.date)) {
    errors.date = "Escolha uma data válida.";
  }
  const keepsOldTime = legacy && !legacy.time && !legacy.allDay && !fields.time &&
    (fields.location.trim() || fields.link.trim());
  if (!fields.allDay && !keepsOldTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(fields.time)) {
    errors.time = "Informe o horário ou marque Dia inteiro.";
  }
  if (/https?:\/\//i.test(fields.location) && fields.location !== legacy?.location) {
    errors.location = "Use o campo de link para o endereço do site.";
  }
  if (fields.link.trim() && !validLink(fields.link.trim()) && fields.link !== legacy?.link) {
    errors.link = "Informe um link completo, começando com https:// ou http://.";
  }
  return errors;
}

export function eventData(fields: EventFields, original?: EventDraft) {
  const date = fields.date ? dateParts(fields.date) : null;
  const previous = original && splitEventDetails(original.timeLocation);
  const unchanged = original && previous && fields.time === previous.time && fields.allDay === previous.allDay &&
    fields.location === previous.location && fields.link === previous.link;
  const timeLocation = unchanged ? original.timeLocation :
    [eventTime(fields), fields.location.trim(), fields.link.trim()].filter(Boolean).join(" • ");
  return {
    title: fields.title.trim(), description: fields.description.trim(), tag: fields.tag.trim(),
    isUrgent: fields.isUrgent, timeLocation,
    day: date?.day ?? original?.day ?? "", month: date?.month ?? original?.month ?? "", year: date?.year ?? null,
  };
}
