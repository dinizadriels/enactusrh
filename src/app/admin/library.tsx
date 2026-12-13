import { useEffect, useState } from "react";
import { ExternalLink, FileText, FolderOpen, Link2, Pencil, PenLine, Plus, SearchX, Trash2 } from "lucide-react";
import { deleteRepositoryDocAction } from "@/app/actions/crud";
import type { RepositoryDocItem } from "@/lib/types";
import { Confirm, Dialog, EmptyState, matches, PageHeading, Search, useWorkspace } from "./workspace";
import { DocumentEditor, libraryKind } from "./document-form";
import { PdfViewer, webLink } from "./library-pdf";
import "./library.css";

type Selection = { mode: "read" | "edit" | "delete"; item: RepositoryDocItem } | { mode: "new" };

export function LibraryPanel() {
  const { data, go, intent, clearIntent, notify, save, busy } = useWorkspace();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [selection, setSelection] = useState<Selection | null>(null);
  const items = data.repositoryDocs;
  const close = () => setSelection(null);

  useEffect(() => {
    if (!intent) return;
    if (intent === "new") {
      setSelection({ mode: "new" });
    } else {
      const item = items.find((entry) => entry.id === Number(intent));
      if (item) setSelection({ mode: "read", item });
      else notify("Este documento não está mais na biblioteca.", "error");
    }
    clearIntent();
  }, [intent, items, clearIntent, notify]);

  function resetFilters() {
    setQuery("");
    setKind("all");
  }

  async function remove(item: RepositoryDocItem) {
    const result = await save(
      () => deleteRepositoryDocAction(item.id),
      "Documento excluído.",
    );
    if (result) close();
  }

  const filtered = items.filter((item) => {
    if (kind !== "all" && libraryKind(item) !== kind) return false;
    return matches(query, item.title, item.description, item.meta, item.fileType, item.linkUrl || "");
  });
  const editor = selection?.mode === "edit" ? selection.item : undefined;
  const editorProps = {
    onClose: close,
    onSaved: () => {
      if (!editor) resetFilters();
      close();
    },
  };

  return (
    <>
      <PageHeading
        title="Biblioteca"
        description={items.length ? `${items.length} ${items.length === 1 ? "documento" : "documentos"}` : undefined}
        actions={
          <button className="rh-btn" disabled={busy} onClick={() => setSelection({ mode: "new" })}>
            <Plus size={18} /> Novo documento
          </button>
        }
      />
      {items.length > 0 && (
        <div className="rh-toolbar rh-lib-toolbar">
          <Search value={query} onChange={setQuery} placeholder="Buscar documentos" filters={kind === "all" ? 0 : 1} />
          <select aria-label="Filtrar por tipo de documento" value={kind} onChange={(event) => setKind(event.target.value)}>
            <option value="all">Todos os tipos</option>
            <option value="Termo">Termos</option>
            <option value="Certificado">Certificados</option>
            <option value="Outro">Outros</option>
          </select>
        </div>
      )}
      {filtered.length ? (
        <ul className="rh-card rh-lib-list" aria-label="Documentos">
          {filtered.map((item) => {
            const address = webLink(item.linkUrl);
            const ItemIcon = item.fileUrl ? FileText : address ? Link2 : FolderOpen;
            return (
              <li key={item.id}>
                <button className="rh-lib-open" onClick={() => setSelection({ mode: "read", item })}>
                  <span className="rh-lib-sign" data-file={!!item.fileUrl}><ItemIcon size={21} /></span>
                  <span className="rh-lib-caption">
                    <strong>{item.title}</strong>
                    {item.description && <span className="rh-lib-summary">{item.description}</span>}
                    <span className="rh-lib-meta">
                      {(item.fileUrl || address) && <b>{item.meta || item.fileType}</b>}
                      {address && <span>{address.hostname}</span>}
                      {!address && !item.fileUrl && <span>Sem anexo</span>}
                    </span>
                  </span>
                </button>
                <div className="rh-lib-actions">
                  {item.fileUrl?.startsWith("pdf:library:") && (
                    <button className="rh-icon" disabled={busy} title="Coletar assinaturas"
                      aria-label={"Coletar assinaturas de " + item.title}
                      onClick={() => go("assinaturas", String(item.id))}><PenLine size={17} /></button>
                  )}
                  {address && (
                    <a className="rh-icon" href={address.href} rel="noopener noreferrer" target="_blank"
                      title="Abrir link em outra aba" aria-label={"Abrir link de " + item.title + " em outra aba"}>
                      <ExternalLink size={17} />
                    </a>
                  )}
                  <button className="rh-icon" disabled={busy} title="Editar" aria-label={"Editar " + item.title}
                    onClick={() => setSelection({ mode: "edit", item })}><Pencil size={17} /></button>
                  <button className="rh-icon danger" disabled={busy} title="Excluir" aria-label={"Excluir " + item.title}
                    onClick={() => setSelection({ mode: "delete", item })}><Trash2 size={17} /></button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : items.length ? (
        <EmptyState icon={SearchX} title="Nenhum documento encontrado"
          action={<button className="rh-btn secondary" onClick={resetFilters}>Limpar filtros</button>} />
      ) : (
        <EmptyState icon={FolderOpen} title="Nenhum documento cadastrado"
          description="Adicione termos, certificados e outros documentos da equipe." />
      )}
      {selection?.mode === "read" && (
        <Dialog title={selection.item.title} onClose={close}
          wide={!!selection.item.fileUrl}
          footer={<>
            <button className="rh-btn secondary" onClick={() => setSelection({ mode: "edit", item: selection.item })}>
              <Pencil size={16} /> Editar documento
            </button>
            {selection.item.fileUrl?.startsWith("pdf:library:") &&
              <button className="rh-btn" disabled={busy} onClick={() => go("assinaturas", String(selection.item.id))}>
                <PenLine size={16} />Coletar assinaturas
              </button>}
          </>}>
          <DocumentDetail item={selection.item} />
        </Dialog>
      )}
      {(selection?.mode === "edit" || selection?.mode === "new") && (
        <DocumentEditor {...editorProps} item={editor} />
      )}
      {selection?.mode === "delete" && (
        <Confirm title="Excluir documento?"
          description={data.collections.some(c => c.sourceId === selection.item.id)
            ? <>Excluir “{selection.item.title}” também desativará os links de coleta deste documento. Os envios já recebidos ficarão em <strong>Assinaturas › Arquivadas</strong>.</>
            : "“" + selection.item.title + "” será removido da biblioteca de toda a equipe. Essa ação não pode ser desfeita."}
          onClose={close} onConfirm={() => remove(selection.item)} confirmLabel="Excluir" />
      )}
    </>
  );
}

function DocumentDetail({ item }: { item: RepositoryDocItem }) {
  const address = webLink(item.linkUrl);
  return (
    <div className="rh-lib-detail">
      {item.meta && <p className="rh-muted">{item.meta}</p>}
      {item.description && <p>{item.description}</p>}
      {address && (
        <a className="rh-btn secondary small" href={address.href} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={16} /> Abrir em {address.hostname}
        </a>
      )}
      {item.fileUrl && <PdfViewer fileUrl={item.fileUrl} fileName={item.title} />}
      {!address && !item.fileUrl && <p className="rh-muted">Edite o documento para anexar um PDF.</p>}
    </div>
  );
}
