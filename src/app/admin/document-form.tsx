import { useId, useRef, useState, type FormEvent } from "react";
import {
  Award, Check, Eye, Files, FileSignature, FolderOpen,
  LockKeyhole, Pencil, Plus,
} from "lucide-react";
import { saveMemberDocumentAction, saveRepositoryDocAction } from "@/app/actions/crud";
import type { DocumentItem, Member, RepositoryDocItem } from "@/lib/types";
import { Confirm, Dialog, DialogCancel, useWorkspace } from "./workspace";
import { downloadName, PdfUpload, PdfViewer } from "./library-pdf";
import "./document-form.css";

type EditorProps = { onClose: () => void } & (
  | { member: Member; item?: DocumentItem }
  | { member?: undefined; item?: RepositoryDocItem; onSaved: () => void }
);

const kinds = [
  { label: "Termo", icon: FileSignature },
  { label: "Certificado", icon: Award },
  { label: "Outro", icon: Files },
] as const;
const terms = [
  { label: "Geral", value: "Termo" },
  { label: "LGPD", value: "Termo LGPD" },
  { label: "Uso de imagem", value: "Termo Consentimento de Imagem" },
];

function guessType(name: string) {
  if (/\bcertificad[oa]s?\b/i.test(name)) return "Certificado";
  if (/\blgpd\b/i.test(name)) return terms[1].value;
  if (/\btermo\b/i.test(name)) return /\bimagem\b/i.test(name) ? terms[2].value : "Termo";
  return "";
}

function kindOf(type: string) {
  if (terms.some(term => term.value === type)) return "Termo";
  return type === "Certificado" ? type : type ? "Outro" : "";
}

// A biblioteca já guarda o formato e o tamanho em "meta". Só separamos o
// prefixo de categoria quando o restante segue o formato usado pelo editor.
function libraryFields(item?: RepositoryDocItem) {
  const match = item?.meta.match(/^(.+) · (PDF(?: · [\d.,]+ [KM]B)?|Link(?: externo)?)$/);
  const format = match?.[2] || item?.meta || "";
  return {
    type: match?.[1] || "",
    size: format.match(/([\d.,]+ [KM]B)$/)?.[1] || "",
  };
}

export function libraryKind(item: RepositoryDocItem) {
  return kindOf(libraryFields(item).type || guessType(item.title)) || "Outro";
}

export function DocumentEditor(props: EditorProps) {
  const { item, member, onClose } = props;
  const { busy, save, today, go } = useWorkspace();
  const formId = useId();
  const initialTitle = member ? item?.name || "" : item?.title || "";
  const initial = member ? { type: item?.type || "", size: item?.size || "" } : libraryFields(item);
  const initialUrl = item?.fileUrl || "";
  const libraryItem = member ? undefined : item;
  const [file, setFile] = useState({
    url: initialUrl, name: initialUrl ? downloadName(initialTitle, "pdf") : "", size: initial.size,
  });
  const [title, setTitle] = useState(initialTitle);
  const [type, setType] = useState(initial.type);
  const [custom, setCustom] = useState(kindOf(initial.type) === "Outro" && !/^outros?$/i.test(initial.type) ? initial.type : "");
  const [description, setDescription] = useState(libraryItem?.description || "");
  const [collect, setCollect] = useState(false);
  const [reading, setReading] = useState(false);
  const [preview, setPreview] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const manualType = useRef(!!initial.type);
  const manualTitle = useRef(!!item);
  const kind = kindOf(type);
  const canCollect = !member && kind === "Termo" && !!file.url && !/^https?:/i.test(file.url);
  const category = kind === "Outro" ? custom.trim() || (/^outros?$/i.test(type) ? type : "Outro") : type;
  const dirty = title !== initialTitle || category !== initial.type || file.url !== initialUrl ||
    description !== (libraryItem?.description || "");
  const needsFile = !file.url && (!item || (!member && !!initialUrl));
  const needsType = !category && (!item || !!member);

  function attach(url: string, name: string, size: string) {
    const suggested = name.replace(/\.pdf$/i, "").replace(/[_\s]+/g, " ").trim();
    if (!manualTitle.current) setTitle(suggested);
    if (!manualType.current) setType(guessType(suggested));
    setFile({ url, name, size });
    if (!url) setPreview(false);
  }

  function selectType(value: string) {
    manualType.current = true;
    setType(value);
  }

  function close() {
    if (dirty) setDiscard(true);
    else onClose();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (reading || busy) return;
    if (needsFile || needsType || !title.trim()) {
      setAttempted(true);
      setPreview(false);
      const form = event.currentTarget;
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    // Um anexo já armazenado chega como referência. Só mandamos o PDF ao trocá-lo.
    const fileUrl = file.url === initialUrl ? undefined : file.url;
    if (props.member) {
      const result = await save(() => saveMemberDocumentAction(props.member.id, {
        id: item?.id, name: title.trim(), type: category, date: props.item?.date || today,
        size: file.size, fileUrl,
      }), item ? "Documento atualizado." : "Documento adicionado à pasta do integrante.");
      if (result) onClose();
      return;
    }
    const format = file.url ? ["PDF", file.size].filter(Boolean).join(" · ") : libraryItem?.fileType;
    const meta = libraryItem && fileUrl === undefined && category === initial.type
      ? libraryItem.meta
      : [category, format].filter(Boolean).join(" · ");
    const result = await save(() => saveRepositoryDocAction({
      id: item?.id, title: title.trim(), description: description.trim(), fileUrl, meta,
    }), item ? "Documento atualizado." : "Documento salvo na biblioteca.");
    if (result) {
      props.onSaved();
      if (collect && canCollect && result.doc) go("assinaturas", String(result.doc.id));
    }
  }

  return (
    <Dialog className={"doc-editor" + (preview ? " is-preview" : "")} immediateClose={dirty}
      title={<>{item ? "Editar documento" : "Novo documento"}<span aria-hidden="true">.</span></>}
      description={<><FolderOpen size={15} />{member ? "Pasta de " + member.name : "Biblioteca do RH"}</>}
      onClose={close} footer={<>
        <span className="doc-access"><LockKeyhole size={15} />Acesso restrito ao RH</span>
        {file.url && <button type="button" className="rh-btn secondary doc-mobile" disabled={busy} onClick={() => setPreview(!preview)}>
          {preview ? <><Pencil size={16} />Editar</> : <><Eye size={16} />Prévia</>}
        </button>}
        <DialogCancel className="rh-btn ghost doc-cancel" />
        <button type="submit" form={formId} className="rh-btn" disabled={busy || reading} aria-busy={busy}>
          {!busy && (item ? <Check size={17} /> : <Plus size={18} />)}
          {busy ? "Salvando…" : collect && canCollect ? "Salvar e continuar" : item ? "Salvar alterações" : "Salvar documento"}
        </button>
      </>}>
      <div className="doc-split">
        <form id={formId} onSubmit={submit} autoComplete="off" noValidate>
          <fieldset disabled={busy} className="doc-fields">
            <div>
              <PdfUpload fileName={file.name} fileUrl={file.url} size={file.size} onReading={setReading}
                disabled={busy} invalid={attempted && needsFile} onChange={attach} />
              {attempted && needsFile && <p role="alert" className="rh-lib-error">Selecione o PDF do documento.</p>}
              {initialUrl && !file.url && (member
                ? <p className="rh-lib-error">Ao salvar, o PDF anterior será removido.</p>
                : !attempted && <p className="rh-muted">Selecione outro PDF para substituir o atual.</p>)}
            </div>
            <div className="rh-field">
              <span id={formId + "-kind"}>Tipo de documento</span>
              <div className="doc-kinds" role="group" aria-labelledby={formId + "-kind"}>
                {kinds.map(({ label, icon: Icon }) => (
                  <button type="button" key={label} aria-pressed={label === kind} aria-invalid={attempted && needsType}
                    onClick={() => selectType(label === kind ? type : label)}>
                    <Icon size={22} />{label}
                    {label === kind && <span><Check size={12} strokeWidth={3} /></span>}
                  </button>
                ))}
              </div>
              {attempted && needsType && <small className="rh-lib-error" role="alert">Escolha o tipo de documento.</small>}
              {kind === "Termo" && <div className="doc-terms" role="group" aria-label="Tipo de termo">
                {terms.map(term => <button type="button" key={term.value} aria-pressed={type === term.value}
                  onClick={() => selectType(term.value)}>{term.label}</button>)}
              </div>}
              {kind === "Outro" && <label className="rh-field doc-custom">
                <span>Qual tipo? <small>(opcional)</small></span>
                <input placeholder="Ex. Declaração" value={custom} onChange={event => setCustom(event.target.value)} />
              </label>}
            </div>
            <div className="rh-field">
              <label htmlFor={formId + "-title"}>Título</label>
              <input id={formId + "-title"} value={title} required aria-invalid={attempted && !title.trim()}
                aria-describedby={attempted && !title.trim() ? formId + "-title-error" : undefined}
                placeholder={kind === "Termo" ? "Ex. Termo de adesão" : kind === "Certificado" ? "Ex. Certificado de participação" : "Nome do documento"}
                onChange={event => { setTitle(event.target.value); manualTitle.current = !!event.target.value.trim(); }} />
              {attempted && !title.trim() && <small id={formId + "-title-error"} className="rh-lib-error" role="alert">Informe o título do documento.</small>}
            </div>
            {!member && <label className="rh-field">
              <span>Descrição <small>(opcional)</small></span>
              <textarea rows={2} value={description} placeholder="Para que serve este documento?"
                onChange={event => setDescription(event.target.value)} />
            </label>}
            {canCollect && <label className="doc-collect">
              <input type="checkbox" checked={collect} onChange={event => setCollect(event.target.checked)} />
              <span>Coletar assinaturas<small>Revise o termo e o prazo antes de gerar o link.</small></span>
            </label>}
          </fieldset>
        </form>
        <aside className="doc-preview" aria-label="Prévia do documento">
          <div className="doc-preview-head"><Eye size={17} />Prévia do PDF</div>
          {file.url ? <PdfViewer compact fileUrl={file.url} fileName={title.trim() || file.name} /> :
            <div className="doc-empty">
              <div aria-hidden="true" />
              <h3>Seu PDF aparece aqui<span>.</span></h3>
              <p>Confira as páginas antes de salvar.</p>
            </div>}
        </aside>
      </div>
      {discard && <Confirm title="Descartar alterações?" description="As alterações que você ainda não salvou serão perdidas."
        onClose={() => setDiscard(false)} onConfirm={onClose} confirmLabel="Descartar" />}
    </Dialog>
  );
}
