import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, CalendarFold, Clock3, Plus } from "lucide-react";
import { eventMonths as months, eventMonthName as monthName, calendarCaption } from "@/lib/event-fields";
import type { EventItem } from "@/lib/types";
import { AgendaCalendar } from "./agenda-calendar";

const pageSize = 3;

function EventLocation({ location }: { location: string }) {
  const url = location.match(/https?:\/\/[^\s]+/i)?.[0];
  const description = url ? location.replace(url, "").replace(/•\s*$/, "").trim() : location;
  return (
    <div className="agenda-location">
      {description && <span><Clock3 size={15} aria-hidden="true" />{description}</span>}
      {url && (
        <a href={url} target="_blank" rel="noopener noreferrer">
          {/teams|meet|zoom/i.test(url) ? "Acessar reunião online" : "Acessar link"}
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

type AgendaProps = { initialEventId?: number; events: EventItem[]; today: string; editorialFont: string };

export function Agenda({ initialEventId, events, today: initialDay, editorialFont }: AgendaProps) {
  const [dayInCampinas, setDayInCampinas] = useState(initialDay);
  const [monthOffset, setMonthOffset] = useState<number | null>(null);
  const initialIndex = Math.max(0, events.findIndex(item => item.id === initialEventId));
  const [start, setStart] = useState(Math.floor(initialIndex / pageSize) * pageSize);
  const [selectedId, setSelectedId] = useState<number | null>(events[initialIndex]?.id ?? null);
  const selected = events.find(item => item.id === selectedId);
  const [day, month, year] = dayInCampinas.split("/").map(Number);
  const today = new Date(year, month - 1, day);
  const sheet = new Date(year, month - 1 + (monthOffset ?? 0), 1);
  const monthly = monthOffset !== null && !events.length;
  const monthLabel = selected ? monthName(selected.month) : months[sheet.getMonth()];
  const dayLabel = selected ? selected.day : String(day).padStart(2, "0");
  const caption = selected && !selected.year
    ? `Evento ${events.indexOf(selected) + 1} de ${events.length}`
    : calendarCaption(dayLabel, monthLabel, selected?.year ?? year);
  const page = events.slice(start, start + pageSize);

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo" });
    const update = () => setDayInCampinas(formatter.format(new Date()));
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  function changePage(next: number) {
    setStart(next);
    setSelectedId(events[next].id);
  }

  return (
    <section className="agenda campus-wrap" id="calendario" tabIndex={-1} aria-labelledby="schedule-title">
      <div className="agenda-heading">
        <h2 id="schedule-title">
          Agenda<span>.</span>
          <svg viewBox="0 0 54 54" aria-hidden="true">
            <path d="M21 3 28 19 49 11 37 29 51 42 31 39 22 52 19 35 2 31 17 21Z" fill="var(--sun)" />
            <path d="M20 1 30 18 49 9 37 28 51 42 31 38 21 52 18 36 2 31 16 21 20 1Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
          </svg>
        </h2>
      </div>
      <AgendaCalendar
        id="agenda-calendar"
        month={monthLabel}
        day={dayLabel}
        caption={caption}
        editorialFont={editorialFont}
        monthly={monthly ? {
          date: sheet, today,
          onChange: delta => setMonthOffset(value => (value ?? 0) + delta),
        } : undefined}
      />
      <div id="eventsTimeline" className="agenda-content">
        {!events.length ? (
          <div className="agenda-empty">
            <h3>Nenhum evento marcado por enquanto.</h3>
            <p>As próximas reuniões, oficinas e atividades do time vão aparecer aqui.</p>
            <button type="button" className="campus-button" aria-controls="agenda-calendar" aria-pressed={monthly}
              onClick={() => setMonthOffset(monthly ? null : 0)}>
              {monthly ? <CalendarFold size={18} aria-hidden="true" /> : <CalendarDays size={18} aria-hidden="true" />}
              {monthly ? "Voltar para hoje" : "Ver calendário mensal"}
            </button>
          </div>
        ) : (
          <>
            {page.map(item => {
              const open = item.id === selectedId;
              return (
                <article className="agenda-event" key={item.id}>
                  <h3>
                    <button type="button" aria-expanded={open} aria-controls={`event-${item.id}`}
                      onClick={() => setSelectedId(open ? null : item.id)}>
                      <span className="schedule-date">{item.day}<small>{item.month}</small></span>
                      <span>{item.isUrgent && <strong className="urgent-tag">Urgente</strong>}{item.title}</span>
                      <Plus size={20} aria-hidden="true" />
                    </button>
                  </h3>
                  <div className="agenda-panel" id={`event-${item.id}`} aria-hidden={!open} inert={!open}>
                    <div className="agenda-detail">
                      {item.timeLocation && <EventLocation location={item.timeLocation} />}
                      {item.description && <p>{item.description}</p>}
                      {item.tag && <strong className={item.isUrgent ? "urgent-tag" : undefined}>{item.tag}</strong>}
                    </div>
                  </div>
                </article>
              );
            })}
            {events.length > pageSize && (
              <div className="agenda-pages">
                <button type="button" aria-label="Eventos anteriores" disabled={!start} onClick={() => changePage(start - pageSize)}>
                  <ArrowLeft size={18} aria-hidden="true" />
                </button>
                <span aria-live="polite">{start + 1}–{start + page.length} de {events.length}</span>
                <button type="button" aria-label="Próximos eventos" disabled={start + pageSize >= events.length} onClick={() => changePage(start + pageSize)}>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
