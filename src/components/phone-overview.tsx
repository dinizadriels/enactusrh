import { ArrowRight, CalendarDays, CheckCheck, ChevronRight, HandHeart, RotateCw } from "lucide-react";
import { eventFields } from "@/lib/event-fields";
import { isUrgent, muralOrder } from "@/lib/notice-order";
import type { Comunicado, EventItem } from "@/lib/types";
import { SectionLink } from "./section-link";

type OverviewProps = {
  notices: Comunicado[];
  events: EventItem[];
  today: string;
  vacancies: number;
  readIds: number[];
  onOpen: (notice: Comunicado) => void;
  onEvent: (event: EventItem) => void;
  failed: boolean;
};

function nextDate(events: EventItem[], today: string) {
  const date = today.split("/").reverse().join("-");
  // Há registros antigos sem ano. Não deduzimos uma data futura para eles.
  const upcoming = events.map(item => {
    const fields = eventFields(item);
    return { item, date: fields.date, key: fields.date + fields.time };
  }).filter(entry => entry.date && entry.date >= date).sort((a, b) => a.key.localeCompare(b.key));
  return upcoming[0]?.item;
}

export function PhoneOverview({ notices, events, today, vacancies, readIds, onOpen, onEvent, failed }: OverviewProps) {
  const featured = muralOrder(notices)[0];
  const next = nextDate(events, today);
  const detail = next?.timeLocation.replace(/https?:\/\/\S+/i, "").replace(/•\s*$/, "").trim();
  return (
    <div className="phone-overview campus-wrap">
      {failed ? (
        <div className="phone-retry" role="alert">
          <p>Não foi possível carregar as novidades do time.</p>
          <button className="campus-button" type="button" onClick={() => location.reload()}>
            <RotateCw size={17} aria-hidden="true" /> Tentar de novo
          </button>
        </div>
      ) : (
        <>
          <div className="overview-row">
            <h2>No mural<span>.</span></h2>
            <SectionLink section="comunicados">Ver todos <ArrowRight size={16} aria-hidden="true" /></SectionLink>
          </div>
          {featured ? (
            <button className="overview-story" type="button" onClick={() => onOpen(featured)} aria-haspopup="dialog">
              <span>
                {isUrgent(featured) ? "Urgente" : featured.categoryName} · {featured.date}
                {readIds.includes(featured.id) && <span><CheckCheck size={16} aria-hidden="true" /> Lido</span>}
              </span>
              <strong>{featured.title}</strong>
              {featured.summary && <span>{featured.summary}</span>}
              <svg viewBox="0 0 256 206" aria-hidden="true"><use href="/mural.svg#megafone" /></svg>
            </button>
          ) : (
            <div className="overview-story overview-quiet">
              <strong>Sem avisos por enquanto.</strong>
              <svg viewBox="0 0 80 80" aria-hidden="true"><use href="/mural.svg#carta" /></svg>
            </div>
          )}
          <div className="overview-row">
            <h2>Na agenda<span>.</span></h2>
            <SectionLink section="calendario">Ver agenda <ArrowRight size={16} aria-hidden="true" /></SectionLink>
          </div>
          <SectionLink section="calendario" className="overview-agenda" onClick={() => { if (next) onEvent(next); }}>
            <span>
              {next ? <>{next.day}<small>{next.month}</small></> : <CalendarDays aria-hidden="true" />}
            </span>
            <span>
              <strong>{next ? next.title : "Nenhum evento próximo."}</strong>
              {next && (detail || next.tag)}
            </span>
            <ChevronRight size={19} aria-hidden="true" />
          </SectionLink>
          <SectionLink className="overview-vacancies" section="processo-seletivo">
            <HandHeart size={25} aria-hidden="true" />
            {vacancies ? (vacancies === 1 ? "1 vaga aberta" : vacancies + " vagas abertas") : "Processo seletivo"}
            <ChevronRight size={19} aria-hidden="true" />
          </SectionLink>
        </>
      )}
    </div>
  );
}
