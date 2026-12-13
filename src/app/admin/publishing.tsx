"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, BellRing, CalendarDays, Clock3, Megaphone, Pencil, Plus, SearchX, Trash2 } from "lucide-react";
import { deleteComunicadoAction, deleteEventAction } from "@/app/actions/crud";
import type { Comunicado, EventItem } from "@/lib/types";
import { Confirm, EmptyState, matches, PageHeading, Search, useWorkspace } from "./workspace";
import { NoticeComposer } from "./notice-composer";
import { EventEditor } from "./event-editor";
import { eventMonths as months, eventMonthName as monthName } from "@/lib/event-fields";
import { isUrgent as urgent } from "@/lib/notice-order";
import "./publishing.css";

const sections = {
  notice: {
    collection: "comunicados", icon: Megaphone, noun: "comunicado", add: "Novo comunicado",
    search: "Buscar no mural", empty: "Nenhum comunicado publicado", remove: deleteComunicadoAction,
    removed: "Comunicado excluído.",
  },
  event: {
    collection: "events", icon: CalendarDays, noun: "evento", add: "Novo evento",
    search: "Buscar na agenda", empty: "Nenhum evento publicado", remove: deleteEventAction,
    removed: "Evento excluído.",
  },
} as const;

const categories = { geral: "Geral", cursos: "Cursos", eventos: "Eventos", urgentes: "Urgentes" };

type Kind = keyof typeof sections;
type Row = Comunicado | EventItem;
type DraftOf<T> = Omit<T, "id"> & { id?: number };
type Draft = DraftOf<Comunicado> | DraftOf<EventItem>;

function newPublication(kind: Kind, today: string, author: string): Draft {
  if (kind === "notice") return {
    title: "", author, authorAvatar: "RH", date: today, summary: "", content: "",
    category: "geral", categoryName: "Geral", priority: "Normal",
  };
  const [day, month, year] = today.split("/");
  return {
    title: "", day, month: months[Number(month) - 1].slice(0, 3), year: Number(year),
    timeLocation: "", tag: "", description: "", isUrgent: false,
  };
}

function muralCategory(value: string) {
  if (["curso", "treinamento", "processo"].includes(value)) return "cursos";
  if (value === "evento") return "eventos";
  return value;
}

function visible(item: Row, query: string, filter: string) {
  if ("content" in item) {
    if (filter && (filter === "urgentes" ? !urgent(item) : filter !== muralCategory(item.category))) return false;
    return matches(query, item.title, item.author, item.summary, item.content, item.date, item.categoryName, item.priority);
  }
  const month = monthName(item.month);
  const dayMonth = item.day.padStart(2, "0") + "/" + String(months.indexOf(month) + 1).padStart(2, "0");
  return (!filter || month === filter) && matches(query, item.title, item.description, item.tag, item.timeLocation,
    item.year ? dayMonth + "/" + item.year : dayMonth, item.day + " de " + month, item.isUrgent ? "Urgente" : "");
}

function EventLocation({ text }: { text: string }) {
  const url = text.match(/https?:\/\/[^\s]+/i)?.[0];
  const location = url ? text.replace(url, "").replace(/•\s*$/, "").trim() : text;
  return (
    <div className="pub-location">
      {location && <span><Clock3 size={15} aria-hidden="true" />{location}</span>}
      {url && <a href={url} target="_blank" rel="noopener noreferrer">
        {/teams|meet|zoom/i.test(url) ? "Acessar reunião" : "Acessar link"} <ArrowUpRight size={15} aria-hidden="true" />
      </a>}
    </div>
  );
}

function Publication({ item }: { item: Row }) {
  if ("content" in item) {
    const category = muralCategory(item.category);
    const stamp = urgent(item) ? "sino" : category === "cursos" ? "caderno" : category === "eventos" ? "calendario" : "carta";
    return (
      <>
        <svg className="pub-stamp" viewBox="0 0 80 80" aria-hidden="true"><use href={`/mural.svg#${stamp}`} /></svg>
        <div className="pub-copy">
          <div className="pub-meta">
            {!item.category.startsWith("urgente") && <strong>{item.categoryName}</strong>}
            {urgent(item) ? <span className="rh-pill red"><BellRing size={13} aria-hidden="true" /> Urgente</span>
              : item.priority !== "Normal" && <span className="rh-pill amber">Prioridade {item.priority.toLowerCase()}</span>}
            <span>{item.date}</span><span>{item.author}</span>
          </div>
          <h3>{item.title}</h3>
          <p>{item.summary || item.content}</p>
        </div>
      </>
    );
  }
  return (
    <>
      <div className="pub-date"><b>{item.day}</b><span>{item.month}</span></div>
      <div className="pub-copy">
        {(item.year || item.tag || item.isUrgent) && <div className="pub-meta">
          {item.year && <span>{item.year}</span>}
          {item.tag && <strong>{item.tag}</strong>}
          {item.isUrgent && <span className="rh-pill red"><BellRing size={13} aria-hidden="true" /> Urgente</span>}
        </div>}
        <h3>{item.title}</h3>
        <EventLocation text={item.timeLocation} />
        {item.description && <p>{item.description}</p>}
      </div>
    </>
  );
}

export function NoticesPanel() {
  return <Publishing kind="notice" title="Comunicados" description="Publique avisos e atualize o mural do time." />;
}

export function EventsPanel() {
  return <Publishing kind="event" title="Agenda" description="Organize reuniões, atividades e prazos do time." />;
}

function Publishing({ kind, title, description }: { kind: Kind; title: string; description: string }) {
  const { data, user, today, intent, clearIntent, busy, save, notify } = useWorkspace();
  const [editing, setEditing] = useState<Draft | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const section = sections[kind];
  const items: Row[] = data[section.collection];
  const results = items.filter(item => visible(item, query, filter));

  function clearFilters() {
    setQuery("");
    setFilter("");
  }

  useEffect(() => {
    if (!intent) return;
    const rows: Row[] = data[sections[kind].collection];
    const date = kind === "event" && intent.match(/^date:(\d{2}\/(?:0[1-9]|1[012])\/\d{4})$/);
    const row = intent === "new" || date ? newPublication(kind, date ? date[1] : today, user.name)
      : rows.find(item => String(item.id) === intent);
    clearFilters();
    if (row) setEditing(row);
    else notify("Esta publicação não está mais disponível.", "error");
    clearIntent();
  }, [kind, data, user.name, today, intent, clearIntent, notify]);

  async function remove() {
    if (busy || !deleting) return;
    if (await save(() => section.remove(deleting.id), section.removed)) setDeleting(null);
  }

  const add = <button type="button" className="rh-btn" disabled={busy}
    onClick={() => setEditing(newPublication(kind, today, user.name))}>
    <Plus size={18} aria-hidden="true" />{section.add}
  </button>;

  return (
    <>
      <PageHeading title={title} description={description} actions={add} />
      {items.length > 0 && <div className="rh-toolbar pub-toolbar">
        <Search value={query} onChange={setQuery} placeholder={section.search} filters={filter ? 1 : 0} />
        {kind === "notice" && (
          <select aria-label="Filtrar por categoria" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">Todas as categorias</option>
            {Object.entries(categories).map(([value, name]) => <option value={value} key={value}>{name}</option>)}
          </select>
        )}
        {kind === "event" && (
          <select aria-label="Filtrar por mês" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">Todos os meses</option>
            {months.map(name => <option key={name}>{name}</option>)}
          </select>
        )}
      </div>}
      {results.length > 0 ? (
        <ul className="rh-card pub-list" aria-label={title}>
          {results.map(item => (
            <li key={item.id}>
              <Publication item={item} />
              <div className="pub-tools">
                <button type="button" className="rh-icon" aria-label={`Editar ${item.title}`} title="Editar"
                  onClick={() => setEditing(item)} disabled={busy}><Pencil size={17} aria-hidden="true" /></button>
                <button type="button" className="rh-icon danger" aria-label={`Excluir ${item.title}`} title="Excluir"
                  onClick={() => setDeleting(item)} disabled={busy}><Trash2 size={17} aria-hidden="true" /></button>
              </div>
            </li>
          ))}
        </ul>
      ) : items.length ? (
        <EmptyState icon={SearchX} title="Nenhum resultado" description="Tente outra busca ou limpe os filtros."
          action={<button className="rh-btn secondary" onClick={clearFilters}>Limpar filtros</button>} />
      ) : <EmptyState icon={section.icon} title={section.empty} />}
      {editing && "content" in editing && <NoticeComposer item={editing} onClose={() => setEditing(null)}
        onSaved={() => { setEditing(null); clearFilters(); }} />}
      {editing && "timeLocation" in editing && <EventEditor item={editing} onClose={() => setEditing(null)}
        onSaved={() => { setEditing(null); clearFilters(); }} />}
      {deleting && <Confirm title={`Excluir ${section.noun}?`}
        description={`O portal deixará de exibir “${deleting.title}”. Essa ação não pode ser desfeita.`}
        onClose={() => { if (!busy) setDeleting(null); }} onConfirm={remove} />}
    </>
  );
}
