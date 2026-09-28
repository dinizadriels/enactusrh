"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Eye, EyeOff, Plus, Search, ShieldCheck, Users, X } from "lucide-react";
import { createAccountAction, listAccountsAction, type Account } from "@/app/actions/accounts";
import { useDialogAccessibility } from "@/lib/use-dialog-accessibility";
import "./accounts-panel.css";

export function AccountsPanel() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reload, setReload] = useState(0);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("admin");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  useDialogAccessibility(open ? "createAccount" : null, () => { if (!submitting.current) setOpen(false); });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError("");
    listAccountsAction().then(result => {
      if (cancelled) return;
      if (result.success) setAccounts(result.data);
      else setLoadError(result.error);
    }).catch(() => { if (!cancelled) setLoadError("Não foi possível carregar as contas. Tente novamente."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [reload]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = new FormData(event.currentTarget);
    submitting.current = true;
    setPending(true);
    setError("");
    try {
      const result = await createAccountAction(form);
      if (!result.success) { setError(result.error); return; }
      setAccounts(current => [...current, result.data].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")));
      setSearch("");
      setOpen(false);
      setSuccess(`Conta de ${result.data.name} criada. O acesso já está disponível com o e-mail ${result.data.email}. Compartilhe a senha diretamente com essa pessoa; nenhum e-mail foi enviado.`);
    } catch {
      setError("Não foi possível concluir o cadastro. Tente novamente.");
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  const visible = accounts.filter(account => `${account.name} ${account.email}`.toLocaleLowerCase("pt-BR").includes(search.trim().toLocaleLowerCase("pt-BR")));
  return (
    <section className="admin-pane active accounts-panel" aria-labelledby="accounts-title">
      <div className="accounts-heading">
        <div><h2 id="accounts-title">Contas de acesso</h2><p>Crie acessos para quem cuida do time.</p></div>
        <button className="btn btn-primary" disabled={loading || !!loadError} onClick={() => { setError(""); setSuccess(""); setShowPassword(false); setRole("admin"); setOpen(true); }}><Plus size={17} /> Nova conta</button>
      </div>
      <p className="accounts-help"><ShieldCheck size={18} /> Somente administradores podem criar contas. Cada pessoa entra com seu próprio e-mail e senha.</p>
      {success && <div className="accounts-success" role="status">{success}</div>}
      {loading ? <p className="portal-empty" role="status">Carregando contas…</p> : loadError ? (
        <div className="portal-empty"><p role="alert">{loadError}</p><button className="btn btn-outline" onClick={() => setReload(value => value + 1)}>Tentar novamente</button></div>
      ) : <>
        <div className="accounts-search"><Search size={18} aria-hidden="true" /><input type="search" aria-label="Buscar contas por nome ou e-mail" placeholder="Buscar por nome ou e-mail" value={search} onChange={event => setSearch(event.target.value)} /></div>
        <p className="results-bar" role="status">{visible.length} conta{visible.length !== 1 ? "s" : ""}</p>
        <ul className="accounts-list">
          {visible.map(account => <li key={account.id}>
            <div className="accounts-avatar" aria-hidden="true">{account.name.split(" ").filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase()}</div>
            <div className="accounts-person"><strong>{account.name}</strong><span>{account.email}</span></div>
            <span className="accounts-role">{account.role === "admin" ? "Administrador" : account.role}</span>
            <span className={`accounts-status ${account.active ? "is-active" : ""}`}>{account.active ? "Ativa" : "Inativa"}</span>
          </li>)}
        </ul>
        {visible.length === 0 && <div className="portal-empty"><Users size={24} /><p>Nenhuma conta encontrada.</p>{search && <button className="btn btn-outline" onClick={() => setSearch("")}>Limpar busca</button>}</div>}
      </>}
      {open && createPortal(<div className="modal-overlay active">
        <div className="modal-container accounts-dialog">
          <div className="modal-header"><h3>Nova conta</h3><button className="modal-close" aria-label="Fechar cadastro" disabled={pending} onClick={() => setOpen(false)}><X size={20} /></button></div>
          <form onSubmit={submit} aria-busy={pending}>
            <div className="modal-body">
              <p className="accounts-intro">Preencha os dados de quem terá acesso ao painel.</p>
              {error && <p className="accounts-error" role="alert">{error}</p>}
              <fieldset disabled={pending} className="accounts-fields">
                <label htmlFor="account-name">Nome<input className="form-control" id="account-name" name="name" placeholder="Nome da pessoa" autoComplete="off" required minLength={2} maxLength={100} /></label>
                <label htmlFor="account-email">E-mail<input className="form-control" type="email" id="account-email" name="email" placeholder="nome@exemplo.com" autoComplete="off" autoCapitalize="none" spellCheck={false} required maxLength={254} /></label>
                <label htmlFor="account-password">Senha</label>
                <div className="accounts-password"><input className="form-control" type={showPassword ? "text" : "password"} id="account-password" name="password" autoComplete="new-password" required minLength={8} maxLength={72} aria-describedby="account-password-help" /><button type="button" aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
                <p id="account-password-help" className="accounts-caption">Use pelo menos 8 caracteres. Compartilhe a senha com a pessoa após criar a conta.</p>
                <label htmlFor="account-role">Perfil de acesso<select className="form-control" id="account-role" name="role" value={role} onChange={event => setRole(event.target.value)} aria-describedby="account-role-help"><option value="admin">Administrador</option></select></label>
                <p id="account-role-help" className="accounts-caption">Gerencia o painel e pode consultar e criar outras contas.</p>
              </fieldset>
            </div>
            <div className="modal-footer"><button type="button" className="btn btn-outline" disabled={pending} onClick={() => setOpen(false)}>Cancelar</button><button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "Criando conta…" : "Criar conta"}</button></div>
          </form>
        </div>
      </div>, document.body)}
    </section>
  );
}
