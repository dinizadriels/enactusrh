import { ChevronLeft, ChevronRight } from "lucide-react";
import { eventMonths as months } from "@/lib/event-fields";
import "./agenda-calendar.css";

const weekdays = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

function MonthGrid({ date, today }: { date: Date; today: Date }) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const start = new Date(year, month, 1).getDay();
  const length = new Date(year, month + 1, 0).getDate();
  const sameMonth = month === today.getMonth() && year === today.getFullYear();
  return (
    <table className="agenda-month" aria-label={`${months[month]} de ${year}`}>
      <thead>
        <tr>{weekdays.map(day => <th key={day} scope="col" aria-label={day}>{day.slice(0, 3)}</th>)}</tr>
      </thead>
      <tbody>
        {Array.from({ length: Math.ceil((length + start) / 7) }, (_, week) => (
          <tr key={week}>
            {weekdays.map((name, column) => {
              const day = week * 7 + column - start + 1;
              return <td key={name}>{day > 0 && day <= length && (
                <span aria-current={sameMonth && day === today.getDate() ? "date" : undefined}>{day}</span>
              )}</td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

type AgendaCalendarProps = {
  month: string;
  day: string;
  caption: string;
  editorialFont: string;
  id?: string;
  monthly?: { date: Date; today: Date; onChange: (delta: number) => void };
};

export function AgendaCalendar({ month, day, caption, editorialFont, id, monthly }: AgendaCalendarProps) {
  return (
    <div className="agenda-desk" id={id}>
      <svg className="agenda-art" viewBox="0 0 640 460" aria-hidden="true"><use href="/agenda.svg#mesa" /></svg>
      <div className="agenda-calendar">
        <div className="agenda-rings" aria-hidden="true">{Array.from({ length: 7 }, (_, n) => <i key={n} />)}</div>
        <div className="agenda-band">
          {monthly && (
            <button type="button" aria-label="Mês anterior" onClick={() => monthly.onChange(-1)}>
              <ChevronLeft aria-hidden="true" />
            </button>
          )}
          <span className={editorialFont} aria-live="polite" aria-atomic="true">
            {month}
            {monthly && <small>{monthly.date.getFullYear()}</small>}
          </span>
          {monthly && (
            <button type="button" aria-label="Próximo mês" onClick={() => monthly.onChange(1)}>
              <ChevronRight aria-hidden="true" />
            </button>
          )}
        </div>
        {monthly ? <MonthGrid key={monthly.date.getTime()} date={monthly.date} today={monthly.today} /> : (
          <div key={month + day + caption} className="agenda-leaf">
            <b data-long={day.length > 2}>{day}</b>
            <small>{caption}</small>
          </div>
        )}
      </div>
      <svg className="agenda-art agenda-foreground" viewBox="0 0 640 460" aria-hidden="true"><use href="/agenda.svg#objetos" /></svg>
    </div>
  );
}
