"use client";

import { useEffect, useState } from "react";
import { Plus, ShieldCheck, Users } from "lucide-react";
import { listAccountsAction, type Account } from "@/app/actions/accounts";
import { Avatar, EmptyState, matches, PageHeading, Search, useWorkspace } from "@/app/admin/workspace";
import { accountProfiles } from "@/lib/account-fields";
import { AccountForm } from "./account-form";
import "./accounts-panel.css";

function accountRole(account: Account) {
  return account.role === "rh" || account.role === "admin" ? accountProfiles[account.role].label : "Sem acesso ao painel";
}

function LoadingAccounts() {
  return (
    <div className="access-loading" role="status">
      <span className="sr-only">Carregando contas…</span>
      {[1, 2, 3].map(row => (
        <div className="access-row" key={row} aria-hidden="true">
          <span className="rh-skeleton" />
          <div><span className="rh-skeleton" /><span className="rh-skeleton" /></div>
          <span className="rh-skeleton" />
          <span className="rh-skeleton" />
        </div>
      ))}
    </div>
  );
}

export function AccountsPanel() {
  const { user, intent, clearIntent } = useWorkspace();
  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [reload, setReload] = useState(0);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    listAccountsAction().then(result => {
      if (cancelled) return;
      if (result.success) setAccounts(result.data);
      else setFailed(true);
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [reload]);

  useEffect(() => {
    if (intent === "new") { setOpen(true); clearIntent(); }
  }, [intent, clearIntent]);

  const visible = accounts?.filter(account =>
    matches(query, account.name, account.email) && (!filter || account.role === filter)
  );
  return (
    <>
      <PageHeading title="Contas e acessos" description="O acesso ao painel é independente do cadastro de integrantes."
        actions={<button className="rh-btn" onClick={() => setOpen(true)} disabled={!accounts} aria-busy={open && !accounts && !failed}>
          {open && !accounts && !failed ? "Carregando…" : <><Plus size={18} />Nova conta</>}
        </button>} />
      <div className="rh-toolbar">
        <Search value={query} onChange={setQuery} placeholder="Nome ou e-mail" filters={filter ? 1 : 0} />
        <select aria-label="Filtrar perfil" value={filter} onChange={event => setFilter(event.target.value)}>
          <option value="">Todos os perfis</option>
          <option value="rh">{accountProfiles.rh.label}</option>
          <option value="admin">{accountProfiles.admin.label}</option>
        </select>
      </div>
      <div className="rh-card">
        {failed ? <div role="alert"><EmptyState icon={ShieldCheck} title="Não foi possível consultar as contas" action={<button className="rh-btn secondary" onClick={() => setReload(v => v + 1)}>Tentar novamente</button>} /></div>
          : !visible ? <LoadingAccounts />
          : !visible.length ? <EmptyState icon={Users} title="Nenhuma conta encontrada" action={<button className="rh-btn secondary" onClick={() => { setQuery(""); setFilter(""); }}>Limpar filtros</button>} />
          : <ul>{visible.map(account => (
              <li key={account.id} className="access-row">
                <Avatar name={account.name} />
                <div><strong>{account.name}{user.email === account.email && " (você)"}</strong><p>{account.email}</p></div>
                <span>{accountRole(account)}</span>
                <span className={`rh-pill ${account.active ? "green" : "gray"}`}>{account.active ? "Ativa" : "Inativa"}</span>
              </li>
            ))}</ul>}
      </div>
      {open && accounts && <AccountForm accounts={accounts} onClose={() => setOpen(false)} onCreated={account => {
        setAccounts(previous => [...(previous ?? []), account].sort((a,b) => a.name.localeCompare(b.name, "pt-BR")));
        setFilter(""); setQuery(""); setOpen(false);
      }} />}
    </>
  );
}
