import { useEffect, useId, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays, CheckCheck, ChevronRight, CircleCheck, Copy, ExternalLink,
  FileSignature, FileText, Inbox, Info, LockKeyhole, Plus, RefreshCw, SearchX,
  ShieldCheck, Users, XCircle,
} from "lucide-react";
import { changeDeadline, closeCollection, createCollection, reviewSubmission } from "@/app/actions/signatures";
import type { SignatureCollection, SignatureRecipient, SignatureSubmission } from "@/lib/signature-types";
import { Avatar, Confirm, Dialog, DialogCancel, EmptyState, matches, PageHeading, Search, useWorkspace } from "./workspace";
import { PdfViewer } from "./library-pdf";
import { useCopyFeedback } from "./use-copy-feedback";
import "./signatures.css";

const dates = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short",
});
const timestamp = (iso: string) => dates.format(new Date(iso));
const deliveryLabel = (item: SignatureSubmission) => "Envio " + item.id.slice(-6).toUpperCase();
const labels = { open: "Aberta", expired: "Prazo vencido", closed: "Encerrada" };

export function SignaturesPanel() {
  const { data, busy, go, intent, clearIntent } = useWorkspace();
  const [showArchive, setShowArchive] = useState(false);
  const archive = data.collections.filter(c => c.sourceId === null);
  const inLibrary = data.collections.filter(c => c.sourceId !== null);
  const archived = showArchive && archive.length > 0;
  const collections = archived ? archive : inLibrary;
  const [selected, setSelected] = useState("");
  const [newFor, setNewFor] = useState<number | null>(null);
  const [refreshing, startRefresh] = useTransition();
  const router = useRouter();
  const current = collections.find(c => c.id === selected) || collections[0];

  useEffect(() => {
    if (!intent) return;
    if (intent.startsWith("review:")) {
      setShowArchive(false);
      setSelected(intent.slice(7));
    } else {
      setNewFor(Number(intent) || 0);
    }
    clearIntent();
  }, [intent, clearIntent]);

  useEffect(() => {
    function onFocus() {
      if (!busy && !document.querySelector("dialog[open]")) startRefresh(() => router.refresh());
    }
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [router, busy]);

  return (
    <>
      <PageHeading title="Assinaturas" description="Compartilhe um termo com a equipe e confira os PDFs recebidos pelo link."
        actions={<>
          <button type="button" className="rh-btn secondary sign-refresh" disabled={busy || refreshing}
            aria-busy={refreshing}
            onClick={() => startRefresh(() => router.refresh())}>
            {!refreshing && <RefreshCw size={16} />}{refreshing ? "Atualizando…" : "Atualizar"}
          </button>
          <button type="button" className="rh-btn" disabled={busy} onClick={() => setNewFor(0)}>
            <Plus size={18} />Nova coleta
          </button>
        </>} />
      {archive.length > 0 && (
        <div className="rh-tabs sign-groups" role="group" aria-label="Listas de coletas">
          <button aria-pressed={!archived} onClick={() => setShowArchive(false)}>Coletas ({inLibrary.length})</button>
          <button aria-pressed={archived} onClick={() => setShowArchive(true)}>Arquivadas ({archive.length})</button>
        </div>
      )}
      {collections.length > 1 && (
        <div className="sign-switch">
          <label className="rh-field">Coleta
            <select value={current.id} disabled={busy} onChange={event => setSelected(event.target.value)}>
              {collections.map(c => (
                <option key={c.id} value={c.id}>
                  {c.title} · {timestamp(c.createdAt)} · {labels[c.status]} · {c.submissions.filter(s => s.status === "waiting").length} a conferir
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {current ? <Collection key={current.id} collection={current} /> : (
        <div className="rh-card sign-welcome">
          <div>
            <h2>{archive.length ? "Nenhuma coleta nesta lista" : "Nenhuma coleta iniciada"}<span>.</span></h2>
            <p>{archive.length
              ? <>Consulte os envios dos termos excluídos em <strong>Arquivadas</strong>.</>
              : data.repositoryDocs.some(doc => doc.fileUrl?.startsWith("pdf:library:"))
              ? <>Em <strong>Nova coleta</strong>, escolha o termo que a equipe vai assinar.</>
              : "Adicione o PDF do termo à Biblioteca antes de iniciar a coleta."}</p>
            <button className="rh-btn secondary" onClick={() => go("modelos")}><FileText size={17} />Ir à Biblioteca</button>
          </div>
        </div>
      )}
      {newFor !== null && <NewCollection initialId={newFor} onClose={() => setNewFor(null)}
        onCreated={id => { setShowArchive(false); setSelected(id); setNewFor(null); }} />}
    </>
  );
}

function DeadlineField({ initial = "" }: { initial?: string }) {
  const { today } = useWorkspace();
  return (
    <label className="rh-field">
      <span>Prazo <small>(opcional)</small></span>
      <input type="date" name="deadline" defaultValue={initial} min={today.split("/").reverse().join("-")} />
      <small>Até o fim do dia, no horário de Brasília. Deixe em branco para receber sem prazo.</small>
    </label>
  );
}

function NewCollection({ initialId, onClose, onCreated }: {
  initialId: number; onClose: () => void; onCreated: (id: string) => void;
}) {
  const { data, busy, save, go } = useWorkspace();
  const docs = data.repositoryDocs.filter(doc => doc.fileUrl?.startsWith("pdf:library:"));
  const count = data.members.filter(member => member.status === "Ativo").length;
  const [id, setId] = useState(initialId || (docs.length === 1 ? docs[0].id : 0));
  const doc = docs.find(item => item.id === id);
  const form = useId();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!doc || busy || !count) return;
    const deadline = String(new FormData(event.currentTarget).get("deadline") || "");
    const result = await save(() => createCollection(doc.id, deadline, doc.updatedAt!), "Coleta criada. O link já está disponível.");
    if (result?.id) onCreated(result.id);
  }

  if (!docs.length || !count) return (
    <Dialog title="Nova coleta" onClose={onClose}>
      {!docs.length
        ? <EmptyState icon={FileText} title="Adicione um PDF à Biblioteca" description="Escolha um termo em branco que possa ser compartilhado com toda a equipe."
            action={<button className="rh-btn" onClick={() => go("modelos", "new")}>Novo documento</button>} />
        : <EmptyState icon={Users} title="Nenhum integrante ativo" description="Cadastre as pessoas da equipe antes de iniciar a coleta."
            action={<button className="rh-btn" onClick={() => go("integrantes")}>Ver pessoas</button>} />}
    </Dialog>
  );

  return (
    <Dialog className="sign-dialog" title={<>Nova coleta<span>.</span></>} onClose={onClose}
      footer={<>
        <DialogCancel className="rh-btn ghost" />
        <button className="rh-btn" form={form} disabled={busy || !doc} type="submit" aria-busy={busy}>
          {!busy && <Plus size={17} />}{busy ? "Criando…" : "Criar coleta"}
        </button>
      </>}>
      <div className="sign-layout">
        <form className="sign-fields" id={form} onSubmit={submit}>
          <fieldset className="rh-form" disabled={busy}>
            <label className="rh-field">PDF da Biblioteca
              <select required value={doc?.id || ""} data-autofocus onChange={event => setId(Number(event.target.value))}>
                <option value="">Escolha um modelo em branco</option>
                {docs.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
              </select>
            </label>
            {doc?.description && <p className="sign-description">{doc.description}</p>}
            <DeadlineField />
            <p className="sign-tip"><Users size={18} />
              <span>A coleta inclui <strong>{count} {count === 1 ? "integrante ativo" : "integrantes ativos"}</strong>. Quem entrar na equipe depois ficará fora desta lista.</span>
            </p>
            <label className="sign-check" key={String(id) + doc?.updatedAt}>
              <input type="checkbox" required disabled={!doc} />
              <span>Conferi que o modelo está em branco e sem dados pessoais. Quem tiver o link poderá ver o título, a descrição e esta cópia do PDF.</span>
            </label>
          </fieldset>
        </form>
        <aside className="sign-preview">
          <h3>Modelo da coleta</h3>
          {doc ? <PdfViewer key={doc.updatedAt} fileUrl={doc.fileUrl} fileName={doc.title} /> :
            <div className="sign-placeholder"><span aria-hidden="true" />Selecione um PDF para conferir o modelo.</div>}
        </aside>
      </div>
    </Dialog>
  );
}

type CollectionProps = { collection: SignatureCollection };
type Pane = "waiting" | "team" | "rejected";

function Collection({ collection }: CollectionProps) {
  const { busy, save } = useWorkspace();
  const { copy, copied, copying } = useCopyFeedback();
  const [dialog, setDialog] = useState<"close" | "deadline" | "model" | "copy">();
  const [pane, setPane] = useState<Pane>("waiting");
  const [checking, setChecking] = useState("");
  const [origin, setOrigin] = useState("");
  const form = useId();
  const { id, status, title, code, deadline, recipients, submissions } = collection;
  const open = status === "open";
  const path = "/assinar/" + code;
  const link = origin + path;
  const waiting = submissions.filter(s => s.status === "waiting");
  const rejected = submissions.filter(s => s.status === "rejected");
  const approved = recipients.filter(r => r.approved).length;
  const total = recipients.length;
  const selected = waiting.find(s => s.id === checking);
  const tabs = [
    { key: "waiting", label: "A conferir", count: waiting.length },
    { key: "team", label: "Equipe", count: total },
    { key: "rejected", label: "Recusados", count: rejected.length },
  ] as const;

  useEffect(() => setOrigin(window.location.origin), []);

  async function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const newDate = String(new FormData(event.currentTarget).get("deadline") || "");
    if (await save(() => changeDeadline(id, newDate), "Prazo atualizado.")) setDialog(undefined);
  }

  async function finish() {
    if (await save(() => closeCollection(id), "Coleta encerrada.")) setDialog(undefined);
  }

  return (
    <>
      <section className="rh-card sign-summary" aria-label="Resumo da coleta">
        <div className="sign-overview">
          <div>
            <div className="sign-meta">
              <span className={"rh-pill " + (open ? "green" : status === "closed" ? "gray" : "amber")}>{labels[status]}</span>
              {collection.sourceId === null
                ? <span>Documento excluído da Biblioteca</span>
                : <span><CalendarDays size={15} />{deadline ? "Até " + deadline.split("-").reverse().join("/") : "Sem prazo"}</span>}
            </div>
            <h2>{title}</h2>
            <div className="sign-links">
              <button onClick={() => setDialog("model")}><FileText size={16} />Ver modelo</button>
              {status !== "closed" && <>
                <button disabled={busy} onClick={() => setDialog("deadline")}>Alterar prazo</button>
                <button className="sign-end" disabled={busy} onClick={() => setDialog("close")}>Encerrar coleta</button>
              </>}
            </div>
          </div>
          <div className="sign-progress">
            <p><strong key={approved}>{approved}</strong> de <b>{total}</b> {total === 1 ? "assinatura validada" : "assinaturas validadas"}</p>
            <progress max={total || 1} value={approved} aria-label="Assinaturas validadas" />
            <small>{total === approved ? "Toda a equipe foi conferida." : (total - approved) + (total - approved === 1 ? " pessoa sem validação" : " pessoas sem validação")}</small>
          </div>
        </div>
        {open && <div className="sign-share">
          <a href={path} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} />Abrir página de assinatura</a>
          <button className="rh-btn small sign-copy" aria-busy={copying} aria-live="polite" disabled={copying}
            data-copied={copied} onClick={() => copy(new URL(path, window.location.origin).href, () => setDialog("copy"))}>
            {copied ? <><CircleCheck size={15} />Link copiado</> : copying ? "Copiando…" : <><Copy size={15} />Copiar link</>}
          </button>
          {/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|$)/.test(origin) &&
            <p><Info size={14} />Neste endereço local, o link só funciona neste computador.</p>}
        </div>}
      </section>
      <div className="rh-tabs sign-tabs" role="group" aria-label="Acompanhar coleta">
        {tabs.map(tab => <button key={tab.key} aria-pressed={pane === tab.key} onClick={() => setPane(tab.key)}>
          {tab.label}<span>{tab.count}</span>
        </button>)}
      </div>
      {pane === "team" ? <Team collection={collection} /> :
        <InboxList items={pane === "waiting" ? waiting : rejected} rejected={pane === "rejected"} closed={!open} onReview={setChecking} />}
      {dialog === "model" && <Dialog wide title={title} description="Cópia original desta coleta." onClose={() => setDialog(undefined)}>
        <PdfViewer fileUrl={"pdf:collection:" + id} fileName={title} />
      </Dialog>}
      {dialog === "copy" && <Dialog title="Copiar link" description="Selecione o endereço e copie para compartilhar com a equipe." onClose={() => setDialog(undefined)}>
        <input aria-label="Link da coleta" data-autofocus readOnly value={link} onFocus={event => event.target.select()} />
      </Dialog>}
      {dialog === "deadline" && <Dialog title="Alterar prazo" onClose={() => setDialog(undefined)}
        description={status === "expired" ? "Definir uma nova data ou remover o prazo reabre a coleta." : title}
        footer={<button type="submit" disabled={busy} aria-busy={busy} form={form} className="rh-btn">{busy ? "Salvando…" : "Salvar prazo"}</button>}>
        <form id={form} onSubmit={update}><DeadlineField initial={deadline} /></form>
      </Dialog>}
      {dialog === "close" && <Confirm title="Encerrar coleta?" description="O link deixará de aceitar envios em definitivo. Você ainda poderá conferir os PDFs recebidos."
        onClose={() => setDialog(undefined)} onConfirm={finish} confirmLabel="Encerrar coleta" />}
      {selected && <Review collection={collection} item={selected} onClose={() => setChecking("")} />}
    </>
  );
}

function InboxList({ items, rejected, closed, onReview }: {
  items: SignatureSubmission[]; rejected: boolean; closed: boolean; onReview: (id: string) => void;
}) {
  if (!items.length) return <div className="rh-card sign-empty">
    {rejected
      ? <EmptyState icon={XCircle} title="Nenhum envio recusado" />
      : <EmptyState icon={Inbox} title="Nenhum PDF para conferir"
          description={closed ? "Esta coleta não recebe novos envios." : "Os novos envios aparecem aqui. Consulte a aba Equipe para ver quem ainda precisa de validação."} />}
  </div>;

  return (
    <>
      {!rejected && <p className="sign-hint">Confira a assinatura de cada PDF para identificar o integrante e arquivar o termo na pasta certa.</p>}
      <ul className="rh-card sign-list">
        {items.map(item => (
          <li key={item.id}>
            <span className="sign-file">{rejected ? <XCircle size={20} /> : <FileSignature size={20} />}</span>
            <div>
              <strong>{deliveryLabel(item)}</strong>
              <small>Recebido em {timestamp(item.receivedAt)} · {item.size}</small>
              {rejected ? <>
                <p>{item.reason}</p>
                <small>Recusado por {item.reviewer}{item.reviewedAt && " em " + timestamp(item.reviewedAt)}</small>
              </> : null}
            </div>
            {!rejected && <button className="rh-btn small secondary" onClick={() => onReview(item.id)}>
              Conferir <ChevronRight size={15} />
            </button>}
          </li>
        ))}
      </ul>
    </>
  );
}

function Team({ collection }: CollectionProps) {
  const { data } = useWorkspace();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [file, setFile] = useState<SignatureRecipient>();
  const people = new Map(data.members.map(person => [person.id, person]));
  const approved = new Map(collection.submissions.filter(s => s.status === "approved").map(s => [s.memberId, s]));
  const recipients = collection.recipients.filter(r => {
    if (filter !== "all" && (filter === "approved") !== r.approved) return false;
    return matches(query, r.name, people.get(r.memberId)?.departmentName || "");
  });
  const selected = file && approved.get(file.memberId);

  return (
    <>
      <div className="rh-toolbar">
        <Search value={query} onChange={setQuery} placeholder="Nome ou área" filters={filter === "all" ? 0 : 1} />
        <select value={filter} onChange={event => setFilter(event.target.value)} aria-label="Filtrar por validação">
          <option value="all">Toda a equipe</option>
          <option value="waiting">Sem validação</option>
          <option value="approved">Validados</option>
        </select>
      </div>
      <ul className="rh-card sign-list">
        {recipients.map(person => {
          const record = approved.get(person.memberId);
          return (
            <li key={person.memberId}>
              <Avatar name={person.name} />
              <div>
                <strong>{person.name}</strong>
                <small>{people.get(person.memberId)?.departmentName}</small>
                {record && <small>Validado por {record.reviewer}{record.reviewedAt && " em " + timestamp(record.reviewedAt)}</small>}
              </div>
              {record
                ? <button className="rh-btn small secondary" onClick={() => setFile(person)}><CircleCheck size={16} />Ver PDF validado</button>
                : <span className="rh-pill amber">Sem validação</span>}
            </li>
          );
        })}
      </ul>
      {!recipients.length && <EmptyState title="Nenhum integrante encontrado" icon={SearchX} />}
      {file && selected && <Dialog wide title={file.name} description={collection.title} onClose={() => setFile(undefined)}>
        <PdfViewer fileUrl={"pdf:submission:" + selected.id} fileName={collection.title + " - " + file.name} />
      </Dialog>}
    </>
  );
}

function Review({ collection, item, onClose }: CollectionProps & { item: SignatureSubmission; onClose: () => void }) {
  const { save, busy, data } = useWorkspace();
  const form = useId();
  const [model, setModel] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [id, setId] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const pending = collection.recipients.filter(r => !r.approved);
  const people = new Map(data.members.map(person => [person.id, person]));
  const member = pending.find(r => r.memberId === id);

  async function approve(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!member || !confirmed || busy) return;
    if (await save(() => reviewSubmission(item.id, { memberId: member.memberId }), "Assinatura validada. PDF arquivado na pasta de " + member.name + ".")) onClose();
  }

  async function reject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reason = String(new FormData(event.currentTarget).get("reason") || "").trim();
    if (!reason || busy) return;
    if (await save(() => reviewSubmission(item.id, { reason }), "Envio recusado.")) onClose();
  }

  return (
    <Dialog className="sign-dialog" title={<>Conferir assinatura<span>.</span></>}
      description={collection.title + " · " + deliveryLabel(item) + " · " + timestamp(item.receivedAt)} onClose={onClose}
      footer={<>
        <button className="rh-btn ghost sign-reject" disabled={busy} onClick={() => setRejecting(true)}>Recusar envio</button>
        <button className="rh-btn" disabled={!confirmed || !member || busy} type="submit" form={form} aria-busy={busy && !rejecting}>
          {busy && !rejecting ? "Arquivando…" : <><CheckCheck size={17} />Validar e arquivar</>}
        </button>
      </>}>
      <div className="sign-layout sign-review">
        <aside className="sign-preview">
          <div className="rh-tabs" role="group" aria-label="PDF para conferir">
            <button aria-pressed={!model} onClick={() => setModel(false)}>PDF recebido</button>
            <button aria-pressed={model} onClick={() => setModel(true)}>Modelo original</button>
          </div>
          <PdfViewer fileUrl={model ? "pdf:collection:" + collection.id : "pdf:submission:" + item.id}
            fileName={(model ? "Modelo" : deliveryLabel(item)) + " - " + collection.title} />
        </aside>
        <form id={form} className="sign-fields" onSubmit={approve}>
          <fieldset className="rh-form" disabled={busy}>
            <div className="sign-instructions">
              <ShieldCheck size={23} />
              <h3>Verifique no ITI</h3>
              <p>Baixe o PDF recebido e envie ao VALIDAR. Confira a assinatura e o titular no relatório. Compare o texto com o modelo original.</p>
              <a className="rh-btn small secondary" target="_blank" rel="noopener noreferrer" href="https://validar.iti.gov.br/">
                Abrir VALIDAR <ExternalLink size={15} />
              </a>
            </div>
            {pending.length ? <>
              <label className="rh-field">Quem assinou?
                <select required value={id || ""} onChange={event => { setId(Number(event.target.value)); setConfirmed(false); }}>
                  <option value="">Selecione o integrante</option>
                  {pending.map(r => {
                    const person = people.get(r.memberId);
                    return <option key={r.memberId} value={r.memberId}>{[r.name, person?.departmentName, person?.email || "Integrante " + r.memberId].filter(Boolean).join(" · ")}</option>;
                  })}
                </select>
              </label>
              <label className="sign-check">
                <input type="checkbox" disabled={!member} required checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />
                <span>Conferi a integridade, o conteúdo e a assinatura{member ? <> de <strong>{member.name}</strong></> : " do integrante"}.</span>
              </label>
              <small className="sign-private"><LockKeyhole size={15} />O PDF será arquivado na pasta do integrante selecionado.</small>
            </> : <p className="sign-tip">Toda a equipe já teve a assinatura validada. Confira se o envio é uma duplicata.</p>}
          </fieldset>
        </form>
      </div>
      {rejecting && <Dialog title="Recusar envio?" onClose={() => setRejecting(false)}
        description="O PDF será descartado. O motivo ficará registrado somente para o RH."
        footer={<>
          <DialogCancel className="rh-btn secondary" />
          <button className="rh-btn danger" form={form + "-reject"} type="submit" disabled={busy} aria-busy={busy}>{busy ? "Recusando…" : "Confirmar recusa"}</button>
        </>}>
        <form id={form + "-reject"} onSubmit={reject}>
          <label className="rh-field">Motivo da recusa
            <input name="reason" required pattern=".*\S.*" maxLength={200} placeholder="Ex. Assinatura ausente" data-autofocus />
          </label>
        </form>
      </Dialog>}
    </Dialog>
  );
}
