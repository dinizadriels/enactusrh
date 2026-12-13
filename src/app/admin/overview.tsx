import { useState } from "react";
import { ArrowRight, CalendarDays, CalendarPlus, ChevronLeft, ChevronRight, FilePlus2, FileSignature, Megaphone, Plus, Sun, UserPlus, UsersRound, type LucideIcon } from "lucide-react";
import { editorial } from "../fonts";
import { eventMonths as months, eventMonthName } from "@/lib/event-fields";
import { useWorkspace, type AdminTab } from "./workspace";
import { PersonStatus, Portrait } from "./people";
import "./overview.css";

const weekdays = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const pad = (value: number) => String(value).padStart(2, "0");

function OverviewCalendar({ date }: { date: Date }) {
  const { data, go } = useWorkspace();
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const year = date.getFullYear();
  const current = new Date(year, date.getMonth() + offset, 1);
  const month = current.getMonth();
  const monthName = months[month];
  const days = new Date(current.getFullYear(), month + 1, 0).getDate();
  const start = current.getDay();
  const entries = data.events.filter(item => (!item.year || item.year === current.getFullYear()) && eventMonthName(item.month) === monthName)
    .sort((a, b) => Number(a.day) - Number(b.day));
  const events = selected ? entries.filter(item => Number(item.day) === selected) : entries;
  const changeMonth = (delta: number) => { setOffset(offset + delta); setSelected(null); };
  const add = () => {
    const day = selected ?? (offset === 0 ? date.getDate() : 1);
    go("cronograma", `date:${pad(day)}/${pad(month + 1)}/${current.getFullYear()}`);
  };
  return (
    <section className="rh-card dash-calendar" aria-label="Agenda do portal">
      <div className="dash-card-top">
        <h2>Agenda</h2>
        <button className="dash-link" onClick={() => go("cronograma")}>Ver agenda <ArrowRight size={15} /></button>
      </div>
      <div className="dash-month">
        <h3 aria-live="polite">{monthName} <span>{current.getFullYear()}</span></h3>
        {!!offset && <button className="dash-link" onClick={() => changeMonth(-offset)}>Hoje</button>}
        <button className="rh-icon" aria-label="Mês anterior" onClick={() => changeMonth(-1)}><ChevronLeft size={18} /></button>
        <button className="rh-icon" aria-label="Próximo mês" onClick={() => changeMonth(1)}><ChevronRight size={18} /></button>
      </div>
      <div className="dash-days" key={offset}>
        {weekdays.map(label => <span key={label} aria-hidden="true">{label.slice(0, 3)}</span>)}
        {Array.from({ length: days }, (_, i) => {
          const day = i + 1;
          const hasEvent = entries.some(item => Number(item.day) === day);
          const isToday = offset === 0 && day === date.getDate();
          return (
            <button key={day} aria-pressed={selected === day} aria-current={isToday ? "date" : undefined}
              aria-label={`${day} de ${monthName.toLowerCase()}${hasEvent ? ", com evento" : ""}`}
              className={hasEvent ? "has-event" : ""} style={i ? undefined : { gridColumnStart: start + 1 }}
              onClick={() => setSelected(selected === day ? null : day)}>
              {day}
            </button>
          );
        })}
      </div>
      <div className="dash-dates" key={offset + ":" + selected}>
        {events.length === 0 ? (
          <div className="dash-no-event">
            <CalendarDays size={20} aria-hidden="true" />
            <p>{selected ? `Nenhum evento em ${pad(selected)}/${pad(month + 1)}.` : "Nenhum evento neste mês."}</p>
          </div>
        ) : events.slice(0, 3).map(event => (
          <button className="dash-event" key={event.id} onClick={() => go("cronograma", String(event.id))}>
            <strong>{event.day.padStart(2, "0")}</strong>
            <span>{event.title}</span>
            <ChevronRight size={16} />
          </button>
        ))}
        {events.length > 3 && <button className="dash-link" onClick={() => go("cronograma")}>Ver mais eventos</button>}
        <button className="rh-btn secondary small" onClick={add}><Plus size={16} />{selected ? `Evento em ${pad(selected)}/${pad(month + 1)}` : "Novo evento"}</button>
      </div>
    </section>
  );
}

function Roster() {
  const { data, go } = useWorkspace();
  const team = data.members.filter(member => member.status === "Ativo");
  return (
    <section className="rh-card dash-roster">
      <div className="dash-card-top">
        <h2>Nosso time <span>{team.length}</span></h2>
        <button className="dash-link" onClick={() => go("integrantes")}>Ver pessoas <ArrowRight size={15} /></button>
      </div>
      {team.slice(-3).reverse().map(member => (
        <button key={member.id} className="dash-person" onClick={() => go("integrantes", String(member.id))}>
          <Portrait member={member} />
          <span><strong>{member.name}</strong><small>{member.role}</small></span>
          <PersonStatus status={member.status} />
          <ChevronRight size={16} />
        </button>
      ))}
      {!team.length && <p className="rh-muted">O time ainda não tem integrantes ativos.</p>}
    </section>
  );
}

function PortalSummary() {
  const { data, go } = useWorkspace();
  function row(tab: AdminTab, Icon: LucideIcon, title: string, detail: string, action: string, intent?: string) {
    return (
      <button className="dash-publication" onClick={() => go(tab, intent)}>
        <span className="dash-symbol"><Icon size={20} aria-hidden="true" /></span>
        <span><strong>{title}</strong><small>{detail}</small></span>
        <span className="dash-row-action">{action}</span><ChevronRight size={16} />
      </button>
    );
  }
  const notices = data.comunicados.length;
  const openings = data.vacancies.filter(row => row.open).length;
  const pending = data.vacancies.reduce((total, row) => total + row.pending, 0);
  return (
    <section className="rh-card dash-portal">
      <div className="dash-card-top"><h2>Portal do time</h2><span className="dash-public-label">Público</span></div>
      {row("comunicados", Megaphone, "Comunicados",
        notices ? data.comunicados[0].title : "Nenhum aviso publicado", notices ? "Gerenciar" : "Criar", notices ? undefined : "new")}
      {row("processo", UsersRound, "Processo seletivo",
        `${openings === 1 ? "1 vaga aberta" : openings + " vagas abertas"} · ${pending === 1 ? "1 inscrição pendente" : pending + " inscrições pendentes"}`,
        pending ? "Analisar" : "Gerenciar", pending ? "pending" : undefined)}
    </section>
  );
}

function MobileShortcuts() {
  const { data, go } = useWorkspace();
  const pending = data.collections.find(collection => collection.sourceId !== null
    && collection.submissions.some(item => item.status === "waiting"));
  return (
    <div className="dash-mobile">
      <div role="group" aria-label="Criar" className="dash-create">
        <button aria-label="Novo integrante" onClick={() => go("integrantes", "new")}><UserPlus />Integrante</button>
        <button aria-label="Novo comunicado" onClick={() => go("comunicados", "new")}><Megaphone />Aviso</button>
        <button aria-label="Novo evento" onClick={() => go("cronograma", "new")}><CalendarPlus />Evento</button>
        <button aria-label="Novo documento" onClick={() => go("modelos", "new")}><FilePlus2 />Documento</button>
      </div>
      {pending && <button className="dash-review" onClick={() => go("assinaturas", "review:" + pending.id)}>
        <FileSignature size={22} aria-hidden="true" />
        <span>Conferir assinaturas<small>{pending.title}</small></span>
        <ChevronRight size={18} aria-hidden="true" />
      </button>}
    </div>
  );
}

export function Overview() {
  const { today, user, go } = useWorkspace();
  const [day, month, year] = today.split("/").map(Number);
  const date = new Date(year, month - 1, day);
  const first = user.name.trim().split(/\s+/)[0];
  const dateLabel = date.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  return (
    <>
      <header className="dash-hello">
        <div>
          <p><Sun size={17} aria-hidden="true" />{dateLabel[0].toUpperCase() + dateLabel.slice(1)}</p>
          <h1>Olá, <em className={editorial.className}>{first}.</em></h1>
          <div className="dash-actions">
            <button className="rh-btn" onClick={() => go("integrantes", "new")}><UserPlus size={17} />Novo integrante</button>
            <button className="rh-btn secondary" onClick={() => go("comunicados", "new")}><Megaphone size={17} />Novo comunicado</button>
          </div>
        </div>
        <div className="dash-drawing" aria-hidden="true" />
      </header>
      <MobileShortcuts />
      <div className="dash-grid">
        <div className="dash-left"><Roster /><PortalSummary /></div>
        <OverviewCalendar date={date} />
      </div>
    </>
  );
}
