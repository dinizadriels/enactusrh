import { useId, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Eye, Layers3, Pencil, SearchX, Trash2 } from "lucide-react";
import { deleteProcessoAreaAction, saveProcessoAreaAction } from "@/app/actions/crud";
import { AreaIcon, FolderClip, TeamArea } from "@/components/team-area";
import { areaDescriptionLimit, areaErrors, areaIcons, areaName, areaTitleLimit, type AreaDraft } from "@/lib/area-fields";
import type { ProcessoAreaItem } from "@/lib/types";
import { Confirm, Dialog, DialogCancel, EmptyState, matches, Search, useWorkspace } from "./workspace";
import "./area-editor.css";

export function AreaList({ query, onSearch, onEdit }: {
  query: string;
  onSearch: (value: string) => void;
  onEdit: (area: ProcessoAreaItem) => void;
}) {
  const { data, busy, save } = useWorkspace();
  const [deleting, setDeleting] = useState<ProcessoAreaItem | null>(null);
  const areas = data.processoAreas;
  const visible = areas.filter(area => matches(query, area.title, area.description));

  async function remove() {
    if (!deleting || busy) return;
    if (await save(() => deleteProcessoAreaAction(deleting.id), "Área excluída.")) setDeleting(null);
  }

  if (!areas.length) return <EmptyState icon={Layers3} title="Nenhuma área publicada"
    description="Crie uma área para mostrar o que essa parte do time faz." />;

  return (
    <>
      <div className="rh-toolbar area-toolbar">
        <Search value={query} onChange={onSearch} placeholder="Buscar áreas" />
        <span className="rh-muted">{areas.length} {areas.length === 1 ? "área" : "áreas"}</span>
      </div>
      {visible.length ? (
        <ol className="rh-card area-list" aria-label="Áreas do time">
          {visible.map(area => (
            <li key={area.id}>
              <span className="area-list-icon"><AreaIcon icon={area.icon} size={22} /></span>
              <div><h3>{area.title}</h3><p>{area.description}</p></div>
              <div className="area-tools">
                <button className="rh-icon" type="button" aria-label={"Editar " + area.title} title="Editar área"
                  disabled={busy} onClick={() => onEdit(area)}><Pencil size={17} /></button>
                <button className="rh-icon danger" type="button" aria-label={"Excluir " + area.title} title="Excluir área"
                  disabled={busy} onClick={() => setDeleting(area)}><Trash2 size={17} /></button>
              </div>
            </li>
          ))}
        </ol>
      ) : <EmptyState icon={SearchX} title="Nenhuma área encontrada"
        action={<button className="rh-btn secondary" type="button" onClick={() => onSearch("")}>Limpar busca</button>} />}
      {deleting && <Confirm title="Excluir área?" onClose={() => setDeleting(null)} onConfirm={remove}
        description={<>“{deleting.title}” deixará de aparecer em Áreas do time. As vagas e inscrições existentes serão mantidas.</>} />}
    </>
  );
}

type Props = { area?: ProcessoAreaItem; onClose: () => void; onSaved: () => void };

export function AreaEditor({ area, onClose, onSaved }: Props) {
  const { data, save, busy } = useWorkspace();
  const id = useId();
  const titleInput = useRef<HTMLInputElement>(null);
  const descriptionInput = useRef<HTMLTextAreaElement>(null);
  const [attempted, setAttempted] = useState(false);
  const areas = data.processoAreas;
  const others = areas.filter(item => item.id !== area?.id);
  const [draft, setDraft] = useState<AreaDraft>(() => ({
    id: area?.id,
    title: area?.title ?? "",
    description: area?.description ?? "",
    icon: area && Object.hasOwn(areaIcons, area.icon) ? area.icon : "fas fa-users",
    order: area ? areas.findIndex(item => item.id === area.id) + 1 : areas.length + 1,
  }));
  const issues = areaErrors(draft, others);
  const titleError = (attempted || draft.title.trim()) && issues.title;
  const descriptionError = attempted && issues.description;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setAttempted(true);
    if (issues.title || issues.description) {
      (issues.title ? titleInput : descriptionInput).current?.focus();
      return;
    }
    const result = await save(() => saveProcessoAreaAction(draft), area ? "Área atualizada." : "Área publicada.");
    if (result) onSaved();
  }

  return (
    <Dialog className="area-editor" wide onClose={onClose}
      title={<>{area ? "Editar área" : "Nova área"}<span aria-hidden="true">.</span></>}
      footer={<>
        <DialogCancel />
        <button type="submit" className="rh-btn" form={id} disabled={busy} aria-busy={busy}>
          {busy ? "Salvando…" : area ? "Salvar alterações" : "Publicar área"}
          {!busy && (area ? <Check size={17} /> : <ArrowUpRight size={17} />)}
        </button>
      </>}>
      <form id={id} noValidate onSubmit={submit}>
        <fieldset disabled={busy} className="area-layout">
          <div className="area-inputs">
            <div className="rh-field">
              <label htmlFor={id + "-title"}>Nome da área</label>
              <input ref={titleInput} data-autofocus required id={id + "-title"} name="title" autoComplete="off"
                maxLength={areaTitleLimit} placeholder="Ex. Projetos" value={draft.title}
                aria-invalid={!!titleError} aria-describedby={titleError ? id + "-title-error" : undefined}
                onChange={event => setDraft({ ...draft, title: event.target.value })} />
              {titleError && <small className="area-error" id={id + "-title-error"} role="alert">{titleError}</small>}
            </div>
            <div className="rh-field">
              <div className="area-label">
                <label htmlFor={id + "-description"}>O que a área faz?</label>
                <small>{draft.description.length}/{areaDescriptionLimit}</small>
              </div>
              <textarea ref={descriptionInput} id={id + "-description"} name="description" required rows={4}
                placeholder="Ex. Trabalhamos com a comunidade para criar e acompanhar projetos de impacto social."
                maxLength={areaDescriptionLimit} value={draft.description} aria-invalid={!!descriptionError}
                aria-describedby={descriptionError ? id + "-description-error" : undefined}
                onChange={event => setDraft({ ...draft, description: event.target.value })} />
              {descriptionError && <small className="area-error" id={id + "-description-error"} role="alert">{descriptionError}</small>}
            </div>
            <div className="rh-field" role="radiogroup" aria-labelledby={id + "-icon"}>
              <div className="area-label">
                <span id={id + "-icon"}>Ícone</span>
                <small>{areaIcons[draft.icon as keyof typeof areaIcons]}</small>
              </div>
              <div className="area-icons">
                {Object.entries(areaIcons).map(([icon, label]) => (
                  <label key={icon} title={label}>
                    <input type="radio" name="icon" value={icon} aria-label={label} checked={draft.icon === icon}
                      onChange={() => setDraft({ ...draft, icon })} />
                    <AreaIcon icon={icon} />
                    {draft.icon === icon && <Check className="area-checked" size={13} strokeWidth={3} aria-hidden="true" />}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="area-display">
            <div className="area-preview">
              <div className="area-preview-label"><Eye size={16} aria-hidden="true" />Prévia no site</div>
              <div className="area-folder-mini">
                <strong>Áreas do time</strong>
                <TeamArea open area={{
                  icon: draft.icon, title: areaName(draft.title) || "Nome da área",
                  description: draft.description.trim() || "A descrição da área aparecerá aqui.",
                }} />
                <FolderClip />
              </div>
            </div>
            {others.length > 0 && <label className="rh-field">
              Posição na lista
              <select value={draft.order} name="order" onChange={event => setDraft({ ...draft, order: Number(event.target.value) })}>
                <option value={1}>1ª · Início da lista</option>
                {others.map((other, index) => (
                  <option key={other.id} value={index + 2}>{index + 2}ª · Após {other.title}</option>
                ))}
              </select>
            </label>}
          </div>
        </fieldset>
      </form>
    </Dialog>
  );
}
