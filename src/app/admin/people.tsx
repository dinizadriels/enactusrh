import { useEffect, useMemo, useState } from "react";
import { FolderOpen, Pencil, SearchX, Trash2, UserPlus, Users } from "lucide-react";
import { deleteMemberAction } from "@/app/actions/crud";
import type { Member, MemberStatus } from "@/lib/types";
import { Avatar, Confirm, EmptyState, matches, PageHeading, Search, useWorkspace } from "./workspace";
import { departments, statuses } from "./people-fields";
import { PersonForm } from "./member-form";
import { Documents } from "./people-records";
import "./people.css";

export function PersonStatus({ status }: { status: MemberStatus }) {
  return <span className={`rh-pill ${status === "Ativo" ? "green" : "gray"}`}>{status}</span>;
}

export function Portrait({ member }: { member: Member }) {
  return (
    <span className="people-portrait" data-color={member.avatarClass}>
      <Avatar name={member.name} />
    </span>
  );
}

type Selection = { mode: "new" } | { mode: "edit" | "documents" | "delete"; id: number };

export function PeoplePanel() {
  const { data: { members }, intent, clearIntent, notify, save, busy } = useWorkspace();
  const [selection, setSelection] = useState<Selection>();
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");
  const member = selection && selection.mode !== "new" ? members.find(person => person.id === selection.id) : undefined;
  const close = () => setSelection(undefined);
  const filtering = Boolean(query.trim() || department || status);

  useEffect(() => {
    if (!intent) return;
    if (intent === "new") setSelection({ mode: "new" });
    else if (members.some(person => person.id === Number(intent))) setSelection({ mode: "edit", id: Number(intent) });
    else notify("Este integrante não está mais cadastrado.", "error");
    clearIntent();
  }, [intent, clearIntent, members, notify]);

  const visible = useMemo(() => members.filter(person =>
    (!department || person.department === department) &&
    (!status || person.status === status) &&
    matches(query, person.name, person.role, person.departmentName, person.course, person.email)
  ).sort((a, b) => a.name.localeCompare(b.name, "pt-BR")), [department, status, query, members]);

  function resetFilters() {
    setQuery("");
    setDepartment("");
    setStatus("");
  }

  async function remove(person: Member) {
    if (await save(() => deleteMemberAction(person.id), "Integrante excluído.")) close();
  }

  return (
    <>
      <PageHeading title="Pessoas"
        actions={<button className="rh-btn" disabled={busy} onClick={() => setSelection({ mode: "new" })}><UserPlus size={18} />Novo integrante</button>} />
      <div className="people-directory">
        <div className="rh-toolbar people-filters">
          <Search value={query} onChange={setQuery} placeholder="Buscar integrantes" filters={[department, status].filter(Boolean).length} />
          <select aria-label="Filtrar por área" value={department} onChange={event => setDepartment(event.target.value)}>
            <option value="">Todas as áreas</option>
            {Object.entries(departments).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
          <select aria-label="Filtrar por situação" value={status} onChange={event => setStatus(event.target.value)}>
            <option value="">Todas as situações</option>
            {statuses.map(value => <option key={value}>{value}</option>)}
          </select>
        </div>
        <div className="people-count">
          <span role="status">
            {filtering ? `${visible.length} de ${members.length}` : members.length} {members.length === 1 ? "integrante" : "integrantes"}
          </span>
          {filtering && <button className="people-link" onClick={resetFilters}>Limpar filtros</button>}
        </div>
        <div className="rh-card people-list">
          {!visible.length ? (
            filtering
              ? <EmptyState icon={SearchX} title="Nenhum integrante encontrado" description="Tente outro termo ou ajuste os filtros." />
              : <EmptyState icon={Users} title="Nenhum integrante cadastrado" />
          ) : (
            <>
              <div className="people-grid people-head" aria-hidden="true">
                <span>Integrante</span><span>Área</span><span className="people-course">Formação</span>
                <span>Situação</span><span className="people-actions-label">Ações</span>
              </div>
              <ul>
                {visible.map(person => (
                  <li key={person.id} className="people-grid people-row">
                    <span className="people-identity">
                      <Portrait member={person} />
                      <span><strong>{person.name}</strong><small>{person.role}</small></span>
                    </span>
                    <span className="people-area">{person.departmentName}</span>
                    <span className="people-course">{person.course || "—"}{person.semester && <small>{person.semester}</small>}</span>
                    <PersonStatus status={person.status} />
                    <div className="people-tools">
                      <button className="rh-icon people-edit" title="Editar integrante" aria-label={`Editar ${person.name}`}
                        aria-haspopup="dialog" disabled={busy} onClick={() => setSelection({ mode: "edit", id: person.id })}>
                        <Pencil size={17} aria-hidden="true" />
                      </button>
                      <button className="rh-icon people-folder" title="Documentos" aria-label={`Documentos de ${person.name} (${person.documents.length})`}
                        aria-haspopup="dialog" disabled={busy} onClick={() => setSelection({ mode: "documents", id: person.id })}>
                        <FolderOpen size={18} aria-hidden="true" />{person.documents.length}
                      </button>
                      <button className="rh-icon danger" title="Excluir integrante" aria-label={`Excluir ${person.name}`}
                        aria-haspopup="dialog" disabled={busy} onClick={() => setSelection({ mode: "delete", id: person.id })}>
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
      {selection?.mode === "new" && <PersonForm onClose={close} onSaved={() => { resetFilters(); close(); }} />}
      {member && selection?.mode === "edit" && <PersonForm key={member.id} member={member} onClose={close} onSaved={close} />}
      {member && selection?.mode === "documents" && <Documents member={member} onClose={close} />}
      {member && selection?.mode === "delete" && (
        <Confirm title="Excluir integrante?"
          description={`O cadastro de ${member.name}, os documentos e os registros vinculados serão excluídos. Essa ação não pode ser desfeita.`}
          onClose={close} onConfirm={() => remove(member)} confirmLabel="Excluir integrante" />
      )}
    </>
  );
}
