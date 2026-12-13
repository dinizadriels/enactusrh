import { useState } from "react";
import { FileText, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteMemberDocumentAction } from "@/app/actions/crud";
import type { DocumentItem, Member } from "@/lib/types";
import { Confirm, Dialog, EmptyState, useWorkspace } from "./workspace";
import { DocumentEditor } from "./document-form";
import { PdfViewer } from "./library-pdf";

function RecordActions({ label, onEdit, onDelete }: { label: string; onEdit?: () => void; onDelete: () => void }) {
  const { busy } = useWorkspace();
  return (
    <div className="people-tools">
      {onEdit && <button className="rh-icon" disabled={busy} title="Editar" aria-label={`Editar ${label}`} onClick={onEdit}><Pencil size={16} /></button>}
      <button className="rh-icon danger" disabled={busy} title="Excluir" aria-label={`Excluir ${label}`} onClick={onDelete}><Trash2 size={16} /></button>
    </div>
  );
}

export function Documents({ member, onClose }: { member: Member; onClose: () => void }) {
  const { save, busy } = useWorkspace();
  const [editing, setEditing] = useState<DocumentItem | "new">();
  const [deleting, setDeleting] = useState<DocumentItem>();
  const [preview, setPreview] = useState<DocumentItem>();

  async function remove() {
    if (deleting && await save(() => deleteMemberDocumentAction(deleting.id), "Documento excluído.")) setDeleting(undefined);
  }

  return (
    <Dialog title={<>Documentos<span aria-hidden="true">.</span></>} description={member.name} wide onClose={onClose} className="people-documents">
      <div className="people-section">
        <span className="rh-muted">{member.documents.length} {member.documents.length === 1 ? "documento" : "documentos"}</span>
        <button className="rh-btn small" disabled={busy} onClick={() => setEditing("new")}><Plus size={16} />Novo documento</button>
      </div>
      {!member.documents.length && <EmptyState icon={FileText} title="Nenhum documento registrado" />}
      <ul className="people-records">
        {[...member.documents].sort((a, b) => b.id - a.id).map(doc => (
          <li key={doc.id}>
            <div className="people-record-head">
              <div>
                <strong>{doc.name}</strong>
                <p className="rh-muted">{[doc.type, doc.date, doc.fileUrl ? doc.size : "Sem anexo"].filter(Boolean).join(" · ")}</p>
              </div>
              <RecordActions label={doc.name} onEdit={doc.signed ? undefined : () => setEditing(doc)} onDelete={() => setDeleting(doc)} />
            </div>
            {doc.fileUrl && (
              <button className="people-link" onClick={() => setPreview(doc)} aria-label={`Ver PDF de ${doc.name}`}><FileText size={16} />Ver PDF</button>
            )}
          </li>
        ))}
      </ul>
      {editing && <DocumentEditor member={member} item={editing === "new" ? undefined : editing} onClose={() => setEditing(undefined)} />}
      {preview && (
        <Dialog title={preview.name} description={preview.type} wide onClose={() => setPreview(undefined)}>
          <PdfViewer fileUrl={preview.fileUrl} fileName={preview.name} />
        </Dialog>
      )}
      {deleting && <Confirm title="Excluir documento?"
        description={deleting.signed
          ? `Excluir o PDF também removerá a validação de ${member.name} nesta coleta. Essa ação não pode ser desfeita.`
          : `“${deleting.name}” será removido da pasta de ${member.name}. Essa ação não pode ser desfeita.`}
        onClose={() => setDeleting(undefined)} onConfirm={remove} />}
    </Dialog>
  );
}
