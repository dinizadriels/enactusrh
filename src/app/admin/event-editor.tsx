import { useId, useRef, useState, type FormEvent } from "react";
import {
  ArrowUpRight, BellRing, CalendarDays, Check, Clock3, Eye, Globe2, Link2, MapPin,
  Pencil, Plus, Send, X,
} from "lucide-react";
import { saveEventAction } from "@/app/actions/crud";
import { AgendaCalendar } from "@/components/agenda-calendar";
import {
  calendarCaption, dateParts, eventErrors, eventFields, eventMonthName, eventMonths, eventTime,
  type EventDraft, type EventFields,
} from "@/lib/event-fields";
import { editorial } from "../fonts";
import { Confirm, Dialog, DialogCancel, useWorkspace } from "./workspace";
import "./event-editor.css";

type Props = { item: EventDraft; onClose: () => void; onSaved: () => void };
const tags = ["Reunião", "Oficina", "Ação", "Prazo"];
const order = ["title", "date", "time", "location", "link", "tag", "description"] as const;

export function EventEditor({ item, onClose, onSaved }: Props) {
  const { save, busy, today } = useWorkspace();
  const formId = useId();
  const initial = eventFields(item);
  const [fields, setFields] = useState(initial);
  const [showLink, setShowLink] = useState(!!initial.link);
  const [custom, setCustom] = useState(!!initial.tag && !tags.includes(initial.tag));
  const [preview, setPreview] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<keyof EventFields, boolean>>>({});
  const [attempted, setAttempted] = useState(false);
  const link = useRef<HTMLInputElement>(null);
  const tag = useRef<HTMLInputElement>(null);
  const errors = eventErrors(fields, item);
  const dirty = (Object.keys(fields) as (keyof EventFields)[]).some(key => initial[key] !== fields[key]);

  function close() {
    if (busy) return;
    if (dirty) setDiscard(true);
    else onClose();
  }

  function input(name: typeof order[number]) {
    const invalid = !!errors[name] && (attempted || !!touched[name]);
    return {
      id: formId + name, name, value: fields[name] ?? "",
      "aria-invalid": invalid,
      "aria-describedby": invalid ? formId + name + "-error" : name === "link" ? formId + "-public" : undefined,
      onBlur: () => setTouched(previous => ({ ...previous, [name]: true })),
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setFields({ ...fields, [name]: event.target.value }),
    };
  }

  function error(name: keyof EventFields) {
    return (attempted || touched[name]) && errors[name] &&
      <small role="alert" id={formId + name + "-error"}>{errors[name]}</small>;
  }

  function changeLegacyDate() {
    const month = eventMonthName(item.month);
    const year = Number(today.slice(-4));
    const index = eventMonths.indexOf(month) + 1;
    const value = [year, String(index).padStart(2, "0"), item.day.padStart(2, "0")].join("-");
    setFields({ ...fields, date: dateParts(value) ? value : "" });
    requestAnimationFrame(() => document.getElementById(formId + "date")?.focus());
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setAttempted(true);
    const first = order.find(key => errors[key]);
    if (first) {
      setPreview(false);
      const field = event.currentTarget.elements.namedItem(first);
      if (field instanceof HTMLElement) requestAnimationFrame(() => field.focus());
      return;
    }
    const result = await save(() => saveEventAction(fields, item.id), item.id ? "Evento atualizado." : "Evento publicado.");
    if (result?.success) onSaved();
    else setPreview(false);
  }

  return (
    <Dialog immediateClose={dirty} className={"event-editor" + (preview ? " is-preview" : "")}
      title={<>{item.id ? "Editar evento" : "Novo evento"}<span aria-hidden="true">.</span></>}
      onClose={close} footer={
        <>
          <label className="event-urgent">
            <input type="checkbox" role="switch" checked={fields.isUrgent} disabled={busy}
              onChange={event => setFields({ ...fields, isUrgent: event.target.checked })} />
            <span aria-hidden="true" />Marcar como urgente
          </label>
          <button type="button" className="rh-btn secondary event-mobile" disabled={busy} onClick={() => setPreview(!preview)}>
            {preview ? <><Pencil size={16} />Editar</> : <><Eye size={17} />Prévia</>}
          </button>
          <DialogCancel className="rh-btn ghost event-cancel" />
          <button type="submit" className="rh-btn" form={formId} disabled={busy} aria-busy={busy}>
            {item.id ? <Check size={18} /> : <Send size={16} />}
            {busy ? "Salvando…" : item.id ? "Salvar alterações" : "Publicar evento"}
          </button>
        </>
      }>
      <div className="event-split">
        <form id={formId} autoComplete="off" noValidate onSubmit={submit}>
          <fieldset className="event-fields" disabled={busy}>
            <div className="rh-field">
              <label htmlFor={formId + "title"}>Título do evento</label>
              <input {...input("title")} data-autofocus required placeholder="Ex. Reunião geral do time" />
              {error("title")}
            </div>
            <div className="event-when">
              <div className="rh-field">
                <div className="event-label">
                  <label htmlFor={formId + "date"}>Data</label>
                  {initial.date === null && fields.date !== null && (
                    <button type="button" onClick={() => setFields({ ...fields, date: null })}>Manter sem ano</button>
                  )}
                </div>
                {fields.date === null ? (
                  <button type="button" className="event-legacy" id={formId + "date"} onClick={changeLegacyDate}
                    title="Alterar data">
                    <CalendarDays size={16} />{item.day} {item.month} · Sem ano <Pencil size={15} />
                  </button>
                ) : (
                  <input {...input("date")} type="date" min="1000-01-01" max="9999-12-31" required />
                )}
                {error("date")}
              </div>
              <div className="rh-field">
                <div className="event-label">
                  <label htmlFor={formId + "time"}>Horário</label>
                  <label className="event-day">
                    <input type="checkbox" checked={fields.allDay}
                      onChange={event => setFields({ ...fields, allDay: event.target.checked })} />Dia inteiro
                  </label>
                </div>
                <input {...input("time")} type="time" disabled={fields.allDay}
                  required={!fields.allDay && (!item.id || !!initial.time || initial.allDay)}
                  value={fields.allDay ? "" : fields.time} />
                {error("time")}
              </div>
            </div>
            <div className="rh-field">
              <div className="event-label">
                <label htmlFor={formId + "location"}>Local <small>(opcional)</small></label>
                {!showLink && <button type="button" onClick={() => {
                  setShowLink(true);
                  requestAnimationFrame(() => link.current?.focus());
                }}><Plus size={15} />Adicionar link</button>}
              </div>
              <div className="event-input">
                <MapPin size={17} />
                <input {...input("location")} placeholder="Ex. Sala 204 ou Google Meet" />
              </div>
              {error("location")}
            </div>
            {showLink && (
              <div className="rh-field">
                <div className="event-label">
                  <label htmlFor={formId + "link"}>Link do evento</label>
                  <button type="button" onClick={() => {
                    setShowLink(false);
                    setFields({ ...fields, link: "" });
                  }}><X size={15} />Remover link</button>
                </div>
                <div className="event-input">
                  <Link2 size={17} />
                  <input {...input("link")} ref={link} type="url" placeholder="https://" spellCheck={false} autoCapitalize="none" />
                </div>
                {error("link")}
                <small className="event-public" id={formId + "-public"}><Globe2 size={14} />O link ficará visível para todos no site.</small>
              </div>
            )}
            <fieldset className="event-tags">
              <legend>Categoria <small>(opcional)</small></legend>
              <div>
                {tags.map(value => <button type="button" key={value} aria-pressed={!custom && fields.tag === value}
                  onClick={() => {
                    setCustom(false);
                    setFields({ ...fields, tag: !custom && fields.tag === value ? "" : value });
                  }}>{value}</button>)}
                <button type="button" aria-pressed={custom} onClick={() => {
                  setFields({ ...fields, tag: "" });
                  setCustom(!custom);
                  if (!custom) requestAnimationFrame(() => tag.current?.focus());
                }}>{custom ? <X size={14} /> : <Plus size={14} />}Outra</button>
              </div>
              {custom && <input {...input("tag")} aria-label="Outra categoria" ref={tag} placeholder="Nome da categoria" />}
            </fieldset>
            <div className="rh-field">
              <label htmlFor={formId + "description"}>Descrição <small>(opcional)</small></label>
              <textarea {...input("description")} rows={3} placeholder="O que o time precisa saber antes do evento?" />
            </div>
          </fieldset>
        </form>
        <EventPreview item={item} fields={fields} />
      </div>
      {discard && <Confirm title="Descartar alterações?" description="As alterações deste evento não serão salvas."
        confirmLabel="Descartar" onClose={() => setDiscard(false)} onConfirm={onClose} />}
    </Dialog>
  );
}

function EventPreview({ item, fields }: { item: EventDraft; fields: EventFields }) {
  const date = fields.date === null ? item : dateParts(fields.date);
  const month = date && eventMonthName(date.month);
  const caption = date?.year ? calendarCaption(date.day, date.month, date.year) : date ? "Sem ano" : "Escolha a data";
  const time = eventTime(fields);
  const location = fields.location.trim();
  const link = fields.link.trim();
  return (
    <aside className="event-preview" aria-label="Prévia do evento">
      <div className="event-preview-head"><Eye size={17} />Prévia na agenda</div>
      <div className="event-sheet">
        <AgendaCalendar month={month || "Agenda"} day={date?.day || "–"} caption={caption} editorialFont={editorial.className} />
      </div>
      <article className="event-ticket">
        {(fields.isUrgent || fields.tag.trim()) && <div className="event-labels">
          {fields.isUrgent && <span className="rh-pill red"><BellRing size={13} />Urgente</span>}
          {fields.tag.trim() && <span className="rh-pill">{fields.tag}</span>}
        </div>}
        <h3>{fields.title.trim() || "Título do evento"}</h3>
        <div className="event-facts">
          <span><Clock3 size={16} />{time || (item.id && !eventFields(item).time ? "Sem horário definido" : "Horário do evento")}</span>
          {location && <span><MapPin size={16} />{location}</span>}
          {link && !eventErrors(fields, item).link && <a href={link} target="_blank" rel="noopener noreferrer">
            {/teams|meet|zoom/i.test(link) ? "Acessar reunião online" : "Acessar link"}<ArrowUpRight size={15} />
          </a>}
        </div>
        {fields.description.trim() && <p>{fields.description}</p>}
      </article>
    </aside>
  );
}
