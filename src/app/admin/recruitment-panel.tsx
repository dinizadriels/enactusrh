"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight, BriefcaseBusiness, ChevronRight, CircleCheck, ClipboardList, Copy, ExternalLink, Inbox, Layers3, Link2, Pencil, Plus, RefreshCw,
  SearchX, UsersRound,
} from "lucide-react";
import { getRecruitmentAction } from "@/app/actions/recruitment";
import type { ApplicationRecord, VacancySummary } from "@/lib/recruitment";
import { Avatar, Dialog, EmptyState, matches, PageHeading, Search, useWorkspace } from "./workspace";
import { VacancyEditor } from "./vacancy-editor";
import { AreaEditor, AreaList } from "./area-editor";
import type { ProcessoAreaItem } from "@/lib/types";
import { ApplicationReview, ApplicationStatus, statusLabels } from "./application-review";
import { useCopyFeedback } from "./use-copy-feedback";
import "./recruitment-panel.css";

type Selection = { vacancies: VacancySummary[]; applications: ApplicationRecord[] };
type View = "vacancies" | "applications" | "areas";
const dateFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "America/Sao_Paulo" });

export function RecruitmentPanel() {
  const { intent, clearIntent, busy, data, notify } = useWorkspace();
  const router = useRouter();
  const [selection, setSelection] = useState<Selection | null>(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState<View | null>(null);
  const [editing, setEditing] = useState<VacancySummary | "new" | null>(null);
  const [editingArea, setEditingArea] = useState<ProcessoAreaItem | "new" | null>(null);
  const [sharing, setSharing] = useState<VacancySummary | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState("");
  const [status, setStatus] = useState("");
  const [opening, setOpening] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    getRecruitmentAction().then(result => {
      if (cancelled) return;
      if (!result.success) {
        setError(result.message);
        setSelection(null);
        return;
      }
      setSelection(result.data);
      setPage(current => current ?? (result.data.applications.length ? "applications" : "vacancies"));
    }).catch(() => {
      if (cancelled) return;
      setSelection(null);
      setError("Não foi possível carregar o processo seletivo.");
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [reload]);

  function clearFilters() {
    setQuery("");
    setPosition("");
    setStatus("");
    setOpening("");
  }

  function switchPage(view: View) {
    clearFilters();
    setPage(view);
  }

  useEffect(() => {
    if (!intent) return;
    clearFilters();
    if (intent === "new-area" || intent.startsWith("area-")) {
      setPage("areas");
      const area = intent === "new-area" ? "new" : data.processoAreas.find(item => item.id === Number(intent.slice(5)));
      if (area) setEditingArea(area);
      else notify("Esta área não está mais disponível.", "error");
    } else if (intent === "new-vacancy") {
      setPage("vacancies");
      setEditing("new");
    } else {
      setPage("applications");
      if (intent === "pending") setStatus("PENDING");
      if (intent.startsWith("vacancy-")) setPosition(intent.slice(8));
    }
    clearIntent();
  }, [intent, data.processoAreas, clearIntent, notify]);

  const vacancies = selection?.vacancies ?? [];
  const applications = selection?.applications ?? [];
  const byId = new Map(vacancies.map(vacancy => [vacancy.id, vacancy]));
  const pending = selection ? applications.filter(item => item.status === "PENDING").length
    : data.vacancies.reduce((sum, vacancy) => sum + vacancy.pending, 0);
  const current = applications.find(item => item.id === selected);
  const view = page ?? (data.vacancies.some(vacancy => vacancy.pending) ? "applications" : "vacancies");

  function vacancySaved(item: VacancySummary) {
    setEditing(null);
    switchPage("vacancies");
    setSelection(previous => previous && ({
      ...previous,
      vacancies: [item, ...previous.vacancies.filter(row => row.id !== item.id)]
        .sort((a, b) => Number(b.open) - Number(a.open) || b.id - a.id),
    }));
    setReload(value => value + 1);
  }

  function reviewed(item: ApplicationRecord) {
    setSelection(previous => {
      if (!previous) return previous;
      const rows = previous.applications.map(row => row.id === item.id ? item : row);
      return {
        applications: rows,
        vacancies: previous.vacancies.map(vacancy => vacancy.id === item.vacancyId ? {
          ...vacancy, pending: rows.filter(row => row.vacancyId === vacancy.id && row.status === "PENDING").length,
        } : vacancy),
      };
    });
  }

  const visibleJobs = vacancies.filter(item =>
    matches(query, item.title, item.area) && (!opening || item.open === (opening === "open")));
  const visiblePeople = applications.filter(item =>
    (!position || String(item.vacancyId) === position) && (!status || status === item.status) &&
    matches(query, item.name, item.email, item.course, item.phone, byId.get(item.vacancyId)?.title ?? ""))
    .sort((a, b) => Number(b.status === "PENDING") - Number(a.status === "PENDING"));
  const emptySearch = <EmptyState icon={SearchX} title="Nenhum resultado" description="Tente outro nome ou ajuste os filtros."
    action={<button className="rh-btn secondary" onClick={clearFilters}>Limpar filtros</button>} />;

  return (
    <>
      <PageHeading title="Processo seletivo"
        description={view === "areas" ? "Apresente as áreas do time na página inicial." : "Publique vagas e analise as inscrições recebidas pelo site."}
        actions={<button type="button" className="rh-btn" disabled={busy}
          onClick={() => view === "areas" ? setEditingArea("new") : setEditing("new")}>
          <Plus size={18} />{view === "areas" ? "Nova área" : "Nova vaga"}
        </button>} />
      <div className="selection-bar">
        <div className="selection-pages" role="group" aria-label="Processo seletivo">
          <button aria-pressed={view === "vacancies"} onClick={() => switchPage("vacancies")}>
            <BriefcaseBusiness size={17} />Vagas
          </button>
          <button aria-pressed={view === "applications"} onClick={() => switchPage("applications")}>
            <Inbox size={18} />Inscrições{pending > 0 && <span aria-label={pending === 1 ? "1 pendente" : pending + " pendentes"}>{pending}</span>}
          </button>
          <button aria-pressed={view === "areas"} onClick={() => switchPage("areas")}>
            <Layers3 size={17} />Áreas
          </button>
        </div>
        {view !== "areas" && <button className="rh-icon" title="Atualizar lista" aria-label="Atualizar lista"
          aria-busy={loading} disabled={loading || busy} onClick={() => { setReload(value => value + 1); router.refresh(); }}>
          {!loading && <RefreshCw size={17} />}
        </button>}
      </div>
      {view === "areas" ? (
        <AreaList query={query} onSearch={setQuery} onEdit={setEditingArea} />
      ) : error ? (
        <div role="alert"><EmptyState icon={Inbox} title={error} action={<button className="rh-btn secondary"
          onClick={() => setReload(value => value + 1)}>Tentar novamente</button>} /></div>
      ) : !selection ? <LoadingSelection view={view} />
        : view === "vacancies" ? (
          !vacancies.length ? <StartSelection /> : <>
            <div className="rh-toolbar selection-filters">
              <Search value={query} onChange={setQuery} placeholder="Vaga ou área" filters={opening ? 1 : 0} />
              <select aria-label="Situação da vaga" value={opening} onChange={event => setOpening(event.target.value)}>
                <option value="">Todas as vagas</option>
                <option value="open">Abertas</option>
                <option value="closed">Fechadas</option>
              </select>
            </div>
            {!visibleJobs.length ? emptySearch : <ul className="selection-jobs" aria-label="Vagas">
              {visibleJobs.map(item => (
                <li key={item.id} className="rh-card selection-job">
                  <div className="selection-job-title">
                    <div className="selection-job-icon"><BriefcaseBusiness size={22} /></div>
                    <div>
                      <h2>{item.title}</h2>
                      <p>{item.area && item.area + " · "}Criada em {dateFormat.format(new Date(item.createdAt))}</p>
                    </div>
                  </div>
                  <span className={"rh-pill " + (item.open ? "green" : "gray")}>{item.open ? "Aberta" : "Fechada"}</span>
                  <button className="selection-job-count" onClick={() => {
                    switchPage("applications"); setPosition(String(item.id));
                  }}>
                    <UsersRound size={17} />
                    <span>{item.total === 1 ? "1 inscrição" : item.total + " inscrições"}
                      {item.pending > 0 && <small>{item.pending === 1 ? "1 pendente" : item.pending + " pendentes"}</small>}
                    </span>
                    <ChevronRight size={16} />
                  </button>
                  <div className="selection-tools">
                    {item.open && <button className="rh-icon" title="Link da vaga"
                      aria-label={"Link da vaga " + item.title} onClick={() => setSharing(item)}>
                      <Link2 size={19} />
                    </button>}
                    <button className="rh-btn secondary small" disabled={busy || loading} onClick={() => setEditing(item)}>
                      <Pencil size={15} />Editar vaga
                    </button>
                  </div>
                </li>
              ))}
            </ul>}
          </>
        ) : (
          <>
            <div className="rh-toolbar selection-filters">
              <Search value={query} onChange={setQuery} placeholder="Buscar inscrições" filters={[position, status].filter(Boolean).length} />
              <select aria-label="Filtrar por vaga" value={position} onChange={event => setPosition(event.target.value)}>
                <option value="">Todas as vagas</option>
                {vacancies.map(item => <option key={item.id} value={item.id}>
                  {item.title}{!item.open && " (fechada)"}
                </option>)}
              </select>
              <select aria-label="Filtrar por situação" value={status} onChange={event => setStatus(event.target.value)}>
                <option value="">Todas as situações</option>
                {Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </div>
            <div className="rh-card selection-inbox">
              {!visiblePeople.length ? (query || status ? emptySearch :
                <EmptyState icon={ClipboardList} title="Nenhuma inscrição recebida"
                  description={position ? "As inscrições desta vaga aparecerão aqui." : "As inscrições enviadas pelo site aparecerão aqui."}
                  action={<button className="rh-btn secondary" onClick={() => switchPage("vacancies")}>Ver vagas<ArrowRight size={16} /></button>} />) :
                <>
                  <div className="selection-grid selection-labels" aria-hidden="true">
                    <span>Nome e curso</span><span>Vaga</span><span>Inscrição</span><span>Situação</span>
                  </div>
                  <ul aria-label="Inscrições">
                    {visiblePeople.map(item => (
                      <li key={item.id}>
                        <button className="selection-grid selection-person" disabled={loading} onClick={() => setSelected(item.id)}>
                          <span className="selection-identity">
                            <Avatar name={item.name} />
                            <span><strong>{item.name}</strong><small>{item.course}</small></span>
                          </span>
                          <span className="selection-position">{byId.get(item.vacancyId)?.title}</span>
                          <time dateTime={item.consentAt}>{dateFormat.format(new Date(item.consentAt))}</time>
                          <ApplicationStatus status={item.status} />
                          <ChevronRight size={18} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </>}
            </div>
          </>
        )}
      {editingArea && <AreaEditor area={editingArea === "new" ? undefined : editingArea}
        onClose={() => setEditingArea(null)} onSaved={() => { setEditingArea(null); clearFilters(); }} />}
      {editing && <VacancyEditor vacancy={editing === "new" ? undefined : editing}
        onClose={() => setEditing(null)} onSaved={vacancySaved} />}
      {sharing && <VacancyLink vacancy={sharing} onClose={() => setSharing(null)} />}
      {current && <ApplicationReview item={current} vacancy={byId.get(current.vacancyId)!}
        onReviewed={reviewed} onClose={() => setSelected(null)} />}
    </>
  );
}

function LoadingSelection({ view }: { view: "vacancies" | "applications" }) {
  const jobs = view === "vacancies";
  return (
    <div className="selection-loading" role="status">
      <span className="sr-only">{jobs ? "Carregando vagas…" : "Carregando inscrições…"}</span>
      <div className="rh-toolbar" aria-hidden="true">
        <span className="rh-skeleton" /><span className="rh-skeleton" />
        {!jobs && <span className="rh-skeleton" />}
      </div>
      <div className={jobs ? "selection-loading-jobs" : "rh-card"} aria-hidden="true">
        {[1, 2, 3].map(row => (
          <div className={jobs ? "rh-card selection-loading-row" : "selection-loading-row"} key={row}>
            <span className="rh-skeleton" />
            <div><span className="rh-skeleton" /><span className="rh-skeleton" /></div>
            <span className="rh-skeleton" />
            <span className="rh-skeleton" />
          </div>
        ))}
      </div>
    </div>
  );
}

function VacancyLink({ vacancy, onClose }: { vacancy: VacancySummary; onClose: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const { copy, copied, copying, failed } = useCopyFeedback();
  const url = new URL("/?vaga=" + vacancy.id, window.location.origin);
  const local = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  return (
    <Dialog title="Link da vaga" description={vacancy.title} onClose={onClose}
      footer={<>
        <a className="rh-btn secondary" href={url.href} target="_blank" rel="noopener noreferrer">
          Ver no site <ExternalLink size={15} />
        </a>
        <button className="rh-btn selection-copy" aria-live="polite" aria-busy={copying} disabled={copying}
          data-copied={copied} onClick={() => copy(url.href, () => input.current?.select())}>
          {copied ? <><CircleCheck size={16} />Link copiado</> : copying ? "Copiando…" : <><Copy size={16} />Copiar link</>}
        </button>
      </>}>
      <label className="rh-field">Link de inscrição
        <input ref={input} readOnly value={url.href} onFocus={event => event.target.select()} />
        <small>{local ? "Este endereço só funciona neste computador. Para divulgar a vaga, copie o link no portal publicado." :
          "Este link abre a ficha de inscrição enquanto a vaga estiver aberta."}</small>
      </label>
      {failed && <p role="status" className="selection-notice">Copie o endereço selecionado.</p>}
    </Dialog>
  );
}

function StartSelection() {
  return (
    <section className="rh-card selection-start">
      <div>
        <h2>Nenhuma vaga cadastrada.</h2>
        <p>Use <strong>Nova vaga</strong> para definir o que a pessoa vai fazer e abrir as inscrições no site.</p>
      </div>
      <div className="selection-folder" aria-hidden="true">
        <span><UsersRound size={31} /></span>
        <span><ClipboardList size={31} /></span>
      </div>
    </section>
  );
}
