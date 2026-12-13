import { useId, useRef, useState, type FormEvent } from "react";
import { Check, Copy, Eye, LockKeyhole, Pencil, Send } from "lucide-react";
import { saveVacancyAction } from "@/app/actions/recruitment";
import { VacancyDetails } from "@/components/vacancy-details";
import { vacancyErrors, type VacancyFields, type VacancySummary } from "@/lib/recruitment";
import { Confirm, Dialog, DialogCancel, useWorkspace } from "./workspace";
import "./vacancy-editor.css";

type Props = {
  vacancy?: VacancySummary;
  onClose: () => void;
  onSaved: (vacancy: VacancySummary) => void;
};

const fieldOrder = ["title", "area", "description", "groupUrl"] as const;

export function VacancyEditor({ vacancy, onClose, onSaved }: Props) {
  const { data, busy, save } = useWorkspace();
  const id = useId();
  const description = useRef<HTMLTextAreaElement>(null);
  const initial: VacancyFields = {
    title: vacancy?.title ?? "",
    area: vacancy?.area ?? "",
    description: vacancy?.description ?? "",
    groupUrl: vacancy?.groupUrl ?? "",
  };
  const [fields, setFields] = useState(initial);
  const [open, setOpen] = useState(vacancy?.open ?? true);
  const [preview, setPreview] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<keyof VacancyFields, boolean>>>({});
  const [attempted, setAttempted] = useState(false);
  const errors = vacancyErrors(fields);
  const dirty = open !== (vacancy?.open ?? true) || fieldOrder.some(key => fields[key] !== initial[key]);
  const areas = data.processoAreas.filter(area => area.title.trim() && area.title.length <= 80);
  const areaText = areas.find(area => area.title.trim().toLowerCase() === fields.area.trim().toLowerCase())
    ?.description.trim();
  const opening = open && !vacancy?.open;
  const closing = !open && vacancy?.open;
  const submitText = opening ? "Publicar vaga" : closing ? "Encerrar inscrições" : vacancy ? "Salvar alterações" : "Salvar vaga";
  const visibility = open
    ? "A vaga ficará visível no site e aceitará inscrições."
    : vacancy?.open || vacancy?.total
      ? "A vaga sai do site e as inscrições recebidas continuam no painel."
      : "A vaga ficará salva apenas no painel do RH.";

  function field(key: keyof VacancyFields) {
    const invalid = !!errors[key] && (attempted || !!touched[key]);
    return {
      id: id + key, name: key, value: fields[key],
      "aria-invalid": invalid,
      "aria-describedby": invalid ? id + key + "-error" : key === "groupUrl" ? id + "-privacy" : undefined,
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setFields({ ...fields, [key]: event.target.value }),
      onBlur: () => setTouched(current => ({ ...current, [key]: true })),
    };
  }

  function error(key: keyof VacancyFields) {
    return (attempted || touched[key]) && errors[key] &&
      <small role="alert" id={id + key + "-error"}>{errors[key]}</small>;
  }

  function close() {
    if (busy) return;
    if (dirty) setDiscard(true);
    else onClose();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const firstError = fieldOrder.find(key => errors[key]);
    if (firstError) {
      setAttempted(true);
      setPreview(false);
      const input = form.elements.namedItem(firstError);
      if (input instanceof HTMLElement) requestAnimationFrame(() => input.focus());
      return;
    }
    const payload = new FormData(form);
    const result = await save(() => saveVacancyAction(payload),
      opening ? "Vaga publicada." : closing ? "Inscrições encerradas." : vacancy ? "Vaga atualizada." : "Vaga salva.");
    if (result?.success) onSaved(result.data);
    else setPreview(false);
  }

  return (
    <Dialog className={"vacancy-editor" + (preview ? " is-preview" : "")} onClose={close} immediateClose={dirty}
      title={<>{vacancy ? "Editar vaga" : "Nova vaga"}<span aria-hidden="true">.</span></>}
      footer={<>
        <label className="vacancy-visibility">
          <input form={id} type="checkbox" name="open" role="switch" checked={open} disabled={busy}
            aria-label="Receber inscrições" aria-describedby={id + "-visibility"} onChange={event => setOpen(event.target.checked)} />
          <span aria-hidden="true" />
          <span>Receber inscrições<small id={id + "-visibility"}>{visibility}</small></span>
        </label>
        <button type="button" className="rh-btn secondary vacancy-mobile" disabled={busy} onClick={() => setPreview(!preview)}>
          {preview ? <><Pencil size={16} />Editar</> : <><Eye size={16} />Prévia</>}
        </button>
        <DialogCancel className="rh-btn ghost vacancy-cancel" />
        <button type="submit" className="rh-btn" form={id} disabled={busy} aria-busy={busy}>
          {!busy && (opening ? <Send size={16} /> : <Check size={18} />)}
          {busy ? opening ? "Publicando…" : closing ? "Encerrando…" : "Salvando…" : submitText}
        </button>
      </>}>
      <div className="vacancy-split">
        <form id={id} noValidate autoComplete="off" onSubmit={submit}>
          {vacancy && <input type="hidden" name="id" value={vacancy.id} />}
          <fieldset disabled={busy} className="vacancy-fields">
            <div className="rh-field">
              <label htmlFor={id + "title"}>Título da vaga</label>
              <input {...field("title")} data-autofocus required maxLength={100} placeholder="Ex. Design para redes sociais" />
              {error("title")}
            </div>
            <div className="rh-field">
              <label htmlFor={id + "area"}>Área <small>(opcional)</small></label>
              <input {...field("area")} maxLength={80} list={areas.length ? id + "-areas" : undefined}
                placeholder={areas.length ? "Escolha ou digite uma área" : "Ex. Comunicação"} />
              {areas.length > 0 && <datalist id={id + "-areas"}>
                {areas.map(area => <option key={area.id} value={area.title.trim()} />)}
              </datalist>}
              {error("area")}
            </div>
            <div className="rh-field">
              <div className="vacancy-caption">
                <label htmlFor={id + "description"}>Descrição da vaga</label>
                {areaText && areaText.length <= 3000 && !fields.description.trim() ? (
                  <button type="button" onClick={() => {
                    setFields({ ...fields, description: areaText });
                    description.current?.focus();
                  }}><Copy size={14} />Usar texto da área</button>
                ) : <small>{fields.description.length} / 3000</small>}
              </div>
              <textarea {...field("description")} ref={description} rows={6} required maxLength={3000}
                placeholder="O que a pessoa vai fazer? Inclua as atividades, a disponibilidade esperada e os requisitos." />
              {error("description")}
            </div>
            <div className="rh-field">
              <label htmlFor={id + "groupUrl"}>Grupo do WhatsApp <small>(opcional)</small></label>
              <input {...field("groupUrl")} type="url" spellCheck={false} autoCapitalize="none"
                placeholder="https://chat.whatsapp.com/…" />
              {error("groupUrl")}
              <small className="vacancy-private" id={id + "-privacy"}>
                <LockKeyhole size={14} />Só o RH vê o link e pode enviá-lo após aprovar a inscrição.
              </small>
            </div>
          </fieldset>
        </form>
        <aside className="vacancy-preview" aria-label="Prévia da vaga">
          <div className="vacancy-preview-heading">
            <span><Eye size={17} />Prévia no site</span>
            <span className={"rh-pill " + (open ? "green" : "gray")} aria-live="polite">{open ? "Visível" : "Oculta"}</span>
          </div>
          <div className="vacancy-frame">
            <div className="vacancy-paper" role="region" tabIndex={0} aria-label="Detalhes da vaga no site">
              <VacancyDetails title={fields.title.trim() || "Título da vaga"} area={fields.area.trim()}
                description={fields.description.trim() || "A descrição da vaga aparece aqui enquanto você escreve."} />
            </div>
          </div>
        </aside>
      </div>
      {discard && <Confirm title="Descartar alterações?" description="As alterações nesta vaga não serão salvas."
        onClose={() => setDiscard(false)} onConfirm={onClose} confirmLabel="Descartar" />}
    </Dialog>
  );
}
