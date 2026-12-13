"use client";

import { useRef, useState } from "react";
import { SectionLink } from "@/components/section-link";
import { closePortalDialog } from "./portal-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, BellRing, CheckCheck, Megaphone, Printer, Search, X } from "lucide-react";
import { useDialogAccessibility } from "@/lib/use-dialog-accessibility";
import type { Comunicado } from "@/lib/types";
import { isUrgent, muralOrder } from "@/lib/notice-order";

type NoticeProps = { notices: Comunicado[]; onOpen: (item: Comunicado) => void };

const urgentCategory = { label: "Urgentes", icon: "sino", values: ["urgentes", "urgente"] };
const categories = [
  { label: "Todos", icon: "", values: [] },
  { label: "Cursos", icon: "caderno", values: ["cursos", "curso", "treinamento", "processo"] },
  { label: "Eventos", icon: "calendario", values: ["eventos", "evento"] },
  { label: "Geral", icon: "carta", values: ["geral"] },
  urgentCategory,
];

function searchable(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function NoticeStrip({ notices, onOpen }: NoticeProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  if (!notices.length) return null;
  const item = notices[index % notices.length];
  function move(by: number) {
    setDirection(by);
    setIndex(current => (current + notices.length + by) % notices.length);
  }

  return (
    <aside className="notice-strip" aria-label="Destaques do mural">
      <div className="campus-wrap">
        <SectionLink section="comunicados"><Megaphone size={23} aria-hidden="true" /> No mural</SectionLink>
        <div aria-live="polite" aria-atomic="true">
          <button className="strip-story" key={item.id} data-direction={direction} aria-haspopup="dialog" onClick={() => onOpen(item)}>
            <span>{item.date}</span>
            <strong>{item.title}</strong>
            <ArrowUpRight aria-hidden="true" size={18} />
          </button>
        </div>
        {notices.length > 1 && (
          <div className="strip-controls">
            <button aria-label="Comunicado anterior" onClick={() => move(-1)}>
              <ArrowLeft size={19} />
            </button>
            <button aria-label="Próximo comunicado" onClick={() => move(1)}>
              <ArrowRight size={19} />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

function NoticeCategory({ item }: { item: Comunicado }) {
  const urgent = isUrgent(item);
  return (
    <strong className={urgent ? "urgent-tag" : undefined}>
      {urgent && <BellRing size={15} aria-hidden="true" />}
      {urgent && !item.category.startsWith("urgente") && "Urgente · "}
      {item.categoryName}
    </strong>
  );
}

type NoticeItemProps = {
  item: Comunicado;
  featured: boolean;
  read: boolean;
  onOpen: NoticeProps["onOpen"];
};

function NoticeItem({ item, featured, read, onOpen }: NoticeItemProps) {
  const artwork = isUrgent(item) ? urgentCategory.icon : categories.find(option => option.values.includes(item.category))?.icon ?? "carta";

  return (
    <article className={featured ? "notice-poster" : "notice-entry"}>
      {!featured && (
        <svg className="notice-stamp" viewBox="0 0 80 80" aria-hidden="true">
          <use href={`/mural.svg#${artwork}`} />
        </svg>
      )}
      <div className="notice-copy">
        <div className="notice-meta">
          <NoticeCategory item={item} />
          <span>{item.date}</span>
          {read && <span className="notice-read"><CheckCheck size={16} aria-hidden="true" /> Lido</span>}
        </div>
        <h3>{item.title}</h3>
        {featured && item.summary && <p>{item.summary}</p>}
      </div>
      <button type="button" className="notice-open" aria-haspopup="dialog"
        aria-label={`Ler comunicado — ${item.title}`} onClick={() => onOpen(item)}>
        {featured && "Ler comunicado"}
        <ArrowUpRight size={19} aria-hidden="true" />
      </button>
      {featured && (
        <svg className="notice-megaphone" viewBox="0 0 256 206" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
          <use href="/mural.svg#megafone" />
        </svg>
      )}
    </article>
  );
}

export function NoticeBoard({ notices, onOpen, readIds }: NoticeProps & { readIds: number[] }) {
  const [activeFilter, setActiveFilter] = useState(categories[0].label);
  const category = categories.find(option => option.label === activeFilter) ?? categories[0];
  const allButton = useRef<HTMLButtonElement>(null);
  const [search, setSearch] = useState("");
  const query = searchable(search.trim());
  const filtered = notices.filter(item => {
    const inCategory = category === urgentCategory
      ? isUrgent(item)
      : !category.values.length || category.values.includes(item.category);
    return inCategory && (!query || [item.title, item.summary, item.content, item.categoryName, item.author]
      .some(text => searchable(text).includes(query)));
  });
  const results = muralOrder(filtered);
  const featured = results[0];

  return (
    <section id="comunicados" tabIndex={-1} className="notices" aria-labelledby="notice-title">
      <div className="campus-wrap">
        <div className="notice-heading">
          <h2 id="notice-title">
            Comunicados<span>.</span>
            <svg viewBox="0 0 232 18" aria-hidden="true">
              <path fill="currentColor" d="M2 10Q119-9 231 10L229 14Q124 3 17 17L0 15ZM63 15Q142 5 210 15L181 15Q126 11 77 18Z" />
            </svg>
          </h2>
          <label className="notice-search">
            <Search size={19} aria-hidden="true" />
            <input type="search" id="comunicadosSearch" aria-label="Buscar comunicados" placeholder="Buscar no mural"
              value={search} onChange={event => setSearch(event.target.value)} />
          </label>
        </div>
        <div className="notice-tools">
          <div className="notice-filters" role="group" aria-label="Filtrar comunicados por categoria">
            {categories.map(option => (
              <button type="button" key={option.label} ref={option === categories[0] ? allButton : undefined}
                aria-pressed={category === option} aria-controls="comunicadosGrid" onClick={() => setActiveFilter(option.label)}>
                {option.label}
              </button>
            ))}
          </div>
          <div className="notice-total">
            <span role="status">{filtered.length} comunicado{filtered.length === 1 ? "" : "s"}</span>
            {(search || category.values.length > 0) && (
              <button type="button" onClick={() => {
                setActiveFilter(categories[0].label);
                setSearch("");
                allButton.current?.focus({ preventScroll: true });
              }}>
                <X size={15} aria-hidden="true" /> Limpar filtros
              </button>
            )}
          </div>
        </div>
        <div id="comunicadosGrid" key={activeFilter} className={results.length >= 4 ? "notice-grid" : "notice-stack"}>
          {!results.length && (
            <div className="notice-empty">
              <svg viewBox="0 0 80 80" aria-hidden="true"><use href="/mural.svg#carta" /></svg>
              <h3>{notices.length ? "Nenhum comunicado encontrado" : "Ainda não há comunicados"}</h3>
              <p>{notices.length ? "Tente outra palavra ou limpe os filtros para ver todos os comunicados." : "Os próximos avisos do time aparecerão aqui."}</p>
            </div>
          )}
          {results.map(item => (
            <NoticeItem key={item.id} item={item} featured={item === featured} read={readIds.includes(item.id)}
              onOpen={onOpen} />
          ))}
        </div>
      </div>
    </section>
  );
}

type DialogProps = { notice: Comunicado; onRead: () => void; onClose: () => void; read: boolean };

export function NoticeDialog({ notice, onRead, onClose, read }: DialogProps) {
  const overlay = useRef<HTMLDialogElement>(null);
  const close = () => closePortalDialog(overlay.current, onClose);
  useDialogAccessibility(overlay);
  return (
    <dialog ref={overlay} className="modal-overlay active" id="viewComunicadoModal" aria-labelledby="viewComunicadoTitle"
      onCancel={event => { event.preventDefault(); close(); }} onClick={event => {
      if (event.target === event.currentTarget) close();
    }}>
      <div className="modal-container notice-dialog">
        <div className="notice-dialog-bar">
          <NoticeCategory item={notice} />
          <button type="button" aria-label="Fechar" onClick={close}><X size={22} /></button>
        </div>
        <div className="notice-text" tabIndex={0} role="region" aria-label="Texto do comunicado">
          <h2 id="viewComunicadoTitle">{notice.title}</h2>
          <p className="notice-byline">{notice.author} · Publicado em {notice.date}</p>
          {notice.summary && notice.summary !== notice.content && <p className="notice-summary">{notice.summary}</p>}
          <div>{notice.content}</div>
        </div>
        <div className="notice-dialog-buttons">
          <button type="button" aria-label="Imprimir ou salvar PDF" onClick={() => window.print()}><Printer size={17} aria-hidden="true" /> Imprimir ou salvar PDF</button>
          <button type="button" className="campus-button" onClick={read ? close : () => closePortalDialog(overlay.current, onRead)}>
            <CheckCheck size={18} aria-hidden="true" /> {read ? "Já estou ciente" : "Ciente do comunicado"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
