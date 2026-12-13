"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  AlignLeft, ArrowUpRight, BellRing, ChevronDown, Eye, Globe2, List, ListOrdered, Pencil, Send,
  Settings2, X,
} from "lucide-react";
import { saveComunicadoAction } from "@/app/actions/crud";
import { isUrgent, muralOrder } from "@/lib/notice-order";
import type { Comunicado, ComunicadoPriority } from "@/lib/types";
import { Confirm, Dialog, DialogCancel, useWorkspace } from "./workspace";
import "./notice-composer.css";

type Notice = Omit<Comunicado, "id"> & { id?: number };
type Props = { item: Notice; onClose: () => void; onSaved: () => void };

const topics = [
  { category: "geral", categoryName: "Geral", art: "carta" },
  { category: "cursos", categoryName: "Cursos", art: "caderno" },
  { category: "eventos", categoryName: "Eventos", art: "calendario" },
] as const;

function isoDate(value: string) {
  const parts = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return parts ? [parts[3], parts[2].padStart(2, "0"), parts[1].padStart(2, "0")].join("-") : "";
}

function portalDate(iso: string) {
  return iso.split("-").reverse().join("/");
}

function Preview({ draft, featured }: { draft: Notice; featured: boolean }) {
  const [reading, setReading] = useState(false);
  const urgent = isUrgent(draft);
  const category = (
    <strong>
      {urgent && <BellRing size={14} aria-hidden="true" />}
      {urgent && !draft.category.startsWith("urgente") && "Urgente · "}
      {draft.categoryName}
    </strong>
  );
  const title = draft.title.trim() || "Título do comunicado";
  const content = draft.content.trim();
  const summary = draft.summary.trim();
  const date = draft.date || "Data do mural";
  return (
    <aside className="write-preview" aria-label="Prévia no portal">
      <div className="write-preview-head">
        <span><Eye size={17} aria-hidden="true" />Prévia</span>
        <div role="group" aria-label="Formato da prévia">
          <button type="button" aria-pressed={!reading} onClick={() => setReading(false)}>Destaque</button>
          <button type="button" aria-pressed={reading} onClick={() => setReading(true)}>Leitura</button>
        </div>
      </div>
      {reading ? (
        <article className="write-reading" tabIndex={0} aria-label="Leitura do comunicado">
          {category}
          <h3>{title}</h3>
          <small>RH Enactus · Publicado em {date}</small>
          {summary && summary !== content && <p>{summary}</p>}
          <div>{content || "A mensagem aparecerá aqui enquanto você escreve."}</div>
        </article>
      ) : (
        <div className="write-board">
          <article className="write-poster">
            <div>{category}<span>{date}</span></div>
            <h3>{title}</h3>
            {summary && <p>{summary}</p>}
            <button type="button" onClick={() => setReading(true)}>
              Ler comunicado <ArrowUpRight size={16} aria-hidden="true" />
            </button>
            <svg viewBox="0 0 256 206" aria-hidden="true"><use href="/mural.svg#megafone" /></svg>
          </article>
          <p>{featured ? "Este aviso ficará em destaque no mural." : "Outro aviso tem prioridade no mural. Este aparecerá na lista de comunicados."}</p>
        </div>
      )}
    </aside>
  );
}

export function NoticeComposer({ item, onClose, onSaved }: Props) {
  const { busy, save, data } = useWorkspace();
  const formId = useId();
  const message = useRef<HTMLTextAreaElement>(null);
  const options = useRef<HTMLDetailsElement>(null);
  const [draft, setDraft] = useState(item);
  const [summaryOpen, setSummaryOpen] = useState(!!item.summary);
  const [discard, setDiscard] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [errors, setErrors] = useState(false);
  const [level, setLevel] = useState<ComunicadoPriority>(item.priority === "Urgente" ? "Normal" : item.priority);
  const dirty = (Object.keys(item) as (keyof Notice)[]).some(key => item[key] !== draft[key]);
  const words = draft.content.replace(/^\s*(?:•|\d+\.)[ \t]+/gm, "").match(/\S+/g)?.length ?? 0;
  const urgent = isUrgent(draft);
  const extraTopic = !topics.some(topic => topic.category === item.category) && !item.category.startsWith("urgente");
  const legacyUrgent = draft.category.startsWith("urgente");
  const nativeDate = !!isoDate(item.date) || !item.date;
  const { id, priority, category, date } = draft;
  const featured = useMemo(() => {
    const current = { priority, category, date };
    const rows = id ? data.comunicados.map(row => row.id === id ? current : row) : [current, ...data.comunicados];
    return muralOrder(rows)[0] === current;
  }, [data.comunicados, id, priority, category, date]);

  useEffect(() => {
    if (!dirty) return;
    function guard(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);

  function update(changes: Partial<Notice>) {
    setDraft(prev => ({ ...prev, ...changes }));
  }

  function close() {
    if (busy) return;
    if (dirty) setDiscard(true);
    else onClose();
  }

  function toggleUrgent() {
    update({
      priority: urgent ? level : "Urgente",
      ...(legacyUrgent && { category: "geral", categoryName: "Geral" }),
    });
  }

  function replaceText(field: HTMLTextAreaElement, from: number, to: number, next: string, select = false) {
    // A seleção deve estar pronta antes da próxima tecla, inclusive em digitação rápida.
    field.setRangeText(next, from, to, select ? "select" : "end");
    field.focus();
    update({ content: field.value });
  }

  function continueList(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    const field = event.currentTarget;
    const { selectionStart: cursor, selectionEnd: end, value } = field;
    if (cursor !== end) return;
    const from = value.slice(0, cursor).lastIndexOf("\n") + 1;
    const line = value.slice(from, cursor);
    const match = /^(?:•|(\d{1,6})\.) (.*)$/.exec(line);
    if (!match) return;
    event.preventDefault();
    if (!match[2].trim()) replaceText(field, from, cursor, "");
    else replaceText(field, cursor, cursor, match[1] ? "\n" + (Number(match[1]) + 1) + ". " : "\n• ");
  }

  // Listas em texto simples, compatíveis com o mural e a impressão.
  function list(ordered: boolean) {
    const field = message.current!;
    const { value, selectionStart: start, selectionEnd: end } = field;
    const from = value.slice(0, start).lastIndexOf("\n") + 1;
    const until = value.indexOf("\n", end > start && value[end - 1] === "\n" ? end - 1 : end);
    const to = until < 0 ? value.length : until;
    const lines = value.slice(from, to).split("\n");
    const remove = lines.every(line => (ordered ? /^\d+\. / : /^• /).test(line));
    const next = lines.map((line, i) => {
      const prefix = remove ? "" : ordered ? String(i + 1) + ". " : "• ";
      return prefix + line.replace(/^(?:\d+\. |• )/, "");
    }).join("\n");
    replaceText(field, from, to, next, start !== end);
  }

  async function submit() {
    if (busy) return;
    const invalid = !draft.title.trim() ? "title" : !words ? "content"
      : !draft.date.trim() ? "date" : !draft.author.trim() ? "author" : "";
    if (invalid) {
      setErrors(true);
      setShowPreview(false);
      if ((invalid === "date" || invalid === "author") && options.current) options.current.open = true;
      requestAnimationFrame(() => {
        const form = document.getElementById(formId) as HTMLFormElement | null;
        const target = form?.elements.namedItem(invalid) as HTMLElement | null;
        target?.focus();
      });
      return;
    }
    const cleaned = { ...draft, title: draft.title.trim(), content: draft.content.trim(), summary: draft.summary.trim(),
      date: draft.date.trim(), author: draft.author.trim() };
    const result = await save(() => saveComunicadoAction(cleaned), id ? "Comunicado atualizado." : "Comunicado publicado.");
    if (result) onSaved();
  }

  return (
    <Dialog immediateClose={dirty} className={"write-dialog" + (showPreview ? " show-preview" : "")} onClose={close}
      title={<>{id ? "Editar comunicado" : "Novo comunicado"}<span aria-hidden="true">.</span></>}
      footer={<>
        <span className="write-audience"><Globe2 size={16} aria-hidden="true" />Publicação imediata no portal</span>
        <button type="button" className="rh-btn secondary write-mobile" disabled={busy}
          onClick={() => setShowPreview(!showPreview)}>
          {showPreview ? <><Pencil size={16} /> Escrever</> : <><Eye size={17} /> Prévia</>}
        </button>
        <DialogCancel className="rh-btn ghost write-cancel" />
        <button type="button" className="rh-btn write-submit" aria-busy={busy} disabled={busy} onClick={submit}>
          <Send size={16} aria-hidden="true" />{busy ? "Salvando…" : id ? "Salvar alterações" : "Publicar"}
        </button>
      </>}>
      <div className="write-split">
        <form id={formId} onSubmit={e => e.preventDefault()} autoComplete="off">
          <fieldset disabled={busy}>
            <div className="write-top">
              <div role="group" aria-label="Categoria" className="write-topics">
                {topics.map(({ category, categoryName, art }) => (
                  <button key={category} type="button" aria-pressed={category === draft.category || (legacyUrgent && category === "geral")}
                    onClick={() => update({ category, categoryName, priority: urgent ? "Urgente" : draft.priority })}>
                    <svg viewBox="0 0 80 80" aria-hidden="true"><use href={"/mural.svg#" + art} /></svg>{categoryName}
                  </button>
                ))}
                {extraTopic && <button type="button" aria-pressed={draft.category === item.category}
                  onClick={() => update({ category: item.category, categoryName: item.categoryName })}>
                  <svg viewBox="0 0 80 80" aria-hidden="true"><use href="/mural.svg#caderno" /></svg>{item.categoryName}
                </button>}
              </div>
              <button className="write-urgent" type="button" role="switch" aria-checked={urgent} onClick={toggleUrgent}>
                Urgente<span />
              </button>
            </div>
            <textarea className="write-title" name="title" data-autofocus rows={1} placeholder="Título do comunicado"
              aria-label="Título do comunicado" required aria-invalid={errors && !draft.title.trim()}
              value={draft.title} onChange={e => update({ title: e.target.value.replace(/\r?\n/g, " ") })}
              onKeyDown={e => { if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); message.current?.focus(); } }} />
            {errors && !draft.title.trim() && <p className="write-error" role="alert">Dê um título ao comunicado.</p>}
            {summaryOpen ? <div className="write-summary">
              <textarea aria-label="Resumo para o mural" rows={2} name="summary" placeholder="Resuma o aviso em uma ou duas frases."
                autoFocus={!item.summary} value={draft.summary} onChange={e => update({ summary: e.target.value })} />
              <button type="button" aria-label="Remover resumo" title="Remover resumo" className="rh-icon"
                onClick={() => { update({ summary: "" }); setSummaryOpen(false); }}><X size={16} /></button>
            </div> : <button type="button" className="write-add" onClick={() => setSummaryOpen(true)}>
              <AlignLeft size={17} /> Adicionar resumo
            </button>}
            <div className="write-message">
              <textarea ref={message} aria-label="Mensagem" name="content" rows={6} placeholder="Escreva a mensagem para o time…"
                required aria-invalid={errors && !words} onKeyDown={continueList}
                value={draft.content} onChange={event => update({ content: event.target.value })} />
              <div>
                <button className="rh-icon" type="button" aria-label="Lista com marcadores" title="Lista com marcadores"
                  onClick={() => list(false)}><List size={19} /></button>
                <button className="rh-icon" type="button" aria-label="Lista numerada" title="Lista numerada"
                  onClick={() => list(true)}><ListOrdered size={19} /></button>
                <span>{words} {words === 1 ? "palavra" : "palavras"}</span>
              </div>
            </div>
            {errors && !words && <p className="write-error" role="alert">Escreva a mensagem antes de publicar.</p>}
            <details className="write-details" ref={options}>
              <summary><Settings2 size={17} />Detalhes da publicação<ChevronDown size={16} /></summary>
              <div>
                <label className="rh-field">Data no mural
                  <input type={nativeDate ? "date" : "text"} name="date" required aria-invalid={errors && !draft.date.trim()}
                    value={nativeDate ? isoDate(draft.date) : draft.date}
                    onChange={e => update({ date: nativeDate ? portalDate(e.target.value) : e.target.value })} />
                  {errors && !draft.date.trim() && <span className="write-error">Informe a data.</span>}
                </label>
                <label className="rh-field">Prioridade interna
                  <select disabled={urgent} value={draft.priority} onChange={e => {
                    const next = e.target.value as ComunicadoPriority;
                    setLevel(next);
                    update({ priority: next });
                  }}>
                    {["Normal", "Média", "Alta"].map(value => <option key={value}>{value}</option>)}
                    {urgent && <option>Urgente</option>}
                  </select>
                </label>
                <label className="rh-field">Autor ou setor
                  <input name="author" required aria-invalid={errors && !draft.author.trim()}
                    value={draft.author} onChange={e => update({ author: e.target.value })} />
                  {errors && !draft.author.trim() && <span className="write-error">Informe o autor ou setor.</span>}
                </label>
              </div>
              <p>A data não agenda a publicação. No portal, a assinatura é RH Enactus.</p>
            </details>
          </fieldset>
        </form>
        <Preview draft={draft} featured={featured} />
      </div>
      {discard && <Confirm title="Descartar alterações?" description="O que você escreveu será perdido."
        onClose={() => setDiscard(false)} onConfirm={onClose} confirmLabel="Descartar" />}
    </Dialog>
  );
}
