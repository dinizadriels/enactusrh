"use client";

import { useId, useState, type FormEvent } from "react";
import {
  Check, Copy, Dices, Eye, EyeOff, Info, KeyRound, Mail, Pencil, ShieldCheck,
  UserRound, UserRoundPlus, UsersRound,
} from "lucide-react";
import { createAccountAction, type Account } from "@/app/actions/accounts";
import { Avatar, Confirm, Dialog, DialogCancel, useWorkspace } from "@/app/admin/workspace";
import { useCopyFeedback } from "@/app/admin/use-copy-feedback";
import { accountFieldErrors, accountProfiles, type AccountFields, type AccountRole } from "@/lib/account-fields";
import { RhWordmark } from "./rh-wordmark";
import "./account-form.css";

const profileIcons = { rh: UsersRound, admin: ShieldCheck };

function AccessBadge({ name, email, role }: { name: string; email: string; role: AccountRole }) {
  const Icon = profileIcons[role];
  return (
    <aside className="account-preview" aria-label="Prévia da conta">
      <div className="account-badge">
        <div className="account-strap" aria-hidden="true"><span /></div>
        <div className="account-brand"><RhWordmark withIcon /></div>
        {name ? <Avatar name={name} /> : <span className="rh-avatar" aria-hidden="true"><UserRound size={37} /></span>}
        <strong>{name || "Nome da pessoa"}</strong>
        <p>{email || "E-mail de acesso"}</p>
        <span key={role} className={"account-tag " + role}><Icon size={16} />{accountProfiles[role].label}</span>
      </div>
    </aside>
  );
}

type AccountFormProps = {
  accounts: Account[];
  onClose: () => void;
  onCreated: (account: Account) => void;
};

export function AccountForm({ accounts, onClose, onCreated }: AccountFormProps) {
  const { busy, save } = useWorkspace();
  const formId = useId();
  const [fields, setFields] = useState<AccountFields>({ name: "", email: "", password: "" });
  const [touched, setTouched] = useState<Partial<Record<keyof AccountFields, boolean>>>({});
  const [role, setRole] = useState<AccountRole>("rh");
  const [showPassword, setShowPassword] = useState(false);
  const [generated, setGenerated] = useState(false);
  const clipboard = useCopyFeedback();
  const [preview, setPreview] = useState(false);
  const [discard, setDiscard] = useState(false);
  const dirty = !!(fields.name || fields.email || fields.password || role !== "rh");
  const passwordHint = clipboard.failed ? "Não foi possível copiar. Mostre a senha e copie manualmente."
    : clipboard.copied ? "Senha copiada."
    : generated ? "Senha gerada. Copie antes de criar a conta." : "Use pelo menos 8 caracteres.";

  const email = fields.email.trim().toLowerCase();
  const errors = accountFieldErrors(fields);
  if (!errors.email && accounts.some(account => account.email.toLowerCase() === email)) {
    errors.email = "Este e-mail já está em uso. Informe outro e-mail.";
  }

  function inputProps(key: keyof AccountFields) {
    return {
      name: key, id: formId + key, value: fields[key], required: true,
      "aria-invalid": Boolean(touched[key] && errors[key]),
      "aria-describedby": (key === "password" || (touched[key] && errors[key])) ? formId + key + "-hint" : undefined,
      onBlur: () => setTouched(current => ({ ...current, [key]: true })),
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
        setFields({ ...fields, [key]: event.target.value });
        if (key === "password") {
          clipboard.reset();
          setGenerated(false);
        }
      },
    };
  }

  function generatePassword() {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    const bytes = crypto.getRandomValues(new Uint8Array(18));
    setFields({ ...fields, password: Array.from(bytes, byte => alphabet[byte & 63]).join("") });
    setShowPassword(false);
    clipboard.reset();
    setGenerated(true);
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
    const firstError = (["name", "email", "password"] as const).find(key => errors[key]);
    if (firstError) {
      setTouched({ name: true, email: true, password: true });
      setPreview(false);
      const field = form.elements.namedItem(firstError);
      if (field instanceof HTMLInputElement) requestAnimationFrame(() => field.focus());
      return;
    }

    const data = new FormData(form);
    const result = await save(async () => {
      const response = await createAccountAction(data);
      return response.success ? response : { success: false as const, message: response.error };
    }, "Conta criada.");
    if (result?.success) onCreated(result.data);
    else setPreview(false);
  }

  return (
    <Dialog className={"account-editor" + (preview ? " is-preview" : "")} immediateClose={dirty}
      title={<>Nova conta<span aria-hidden="true">.</span></>} onClose={close}
      footer={
        <>
          <span className="account-help"><Info size={16} />O portal não envia a senha por e-mail.</span>
          <button type="button" className="rh-btn secondary account-mobile" disabled={busy}
            onClick={() => setPreview(!preview)}>
            {preview ? <><Pencil size={16} />Editar</> : <><Eye size={17} />Prévia</>}
          </button>
          <DialogCancel className="rh-btn ghost account-cancel" />
          <button type="submit" form={formId} className="rh-btn" disabled={busy} aria-busy={busy}>
            {!busy && <UserRoundPlus size={18} />}{busy ? "Criando…" : "Criar conta"}
          </button>
        </>
      }>
      <div className="account-split">
        <form id={formId} onSubmit={submit} noValidate autoComplete="off">
          <fieldset className="account-fields" disabled={busy}>
            <div className="rh-field">
              <label htmlFor={formId + "name"}>Nome completo</label>
              <div className="account-input">
                <UserRound size={17} />
                <input {...inputProps("name")} data-autofocus maxLength={100} placeholder="Ex. Marina Silva" />
              </div>
              {touched.name && errors.name && <small id={formId + "name-hint"} role="alert">{errors.name}</small>}
            </div>
            <div className="rh-field">
              <label htmlFor={formId + "email"}>E-mail de acesso</label>
              <div className="account-input">
                <Mail size={17} />
                <input {...inputProps("email")} type="email" maxLength={254} autoCapitalize="none"
                  spellCheck={false} placeholder="nome@exemplo.com" />
              </div>
              {touched.email && errors.email && <small id={formId + "email-hint"} role="alert">{errors.email}</small>}
            </div>
            <div className="rh-field">
              <div className="account-password-label">
                <label htmlFor={formId + "password"}>Senha de acesso</label>
                <button type="button" onClick={generatePassword}><Dices size={16} />Gerar senha</button>
              </div>
              <div className="account-input account-password">
                <KeyRound size={17} />
                <input {...inputProps("password")} type={showPassword ? "text" : "password"} autoComplete="new-password"
                  spellCheck={false} autoCapitalize="none" placeholder="Digite a senha" />
                <div>
                  <button type="button" className="rh-icon" onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"} title={showPassword ? "Ocultar senha" : "Mostrar senha"}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                  <button type="button" className="rh-icon" disabled={!fields.password || clipboard.copying}
                    aria-busy={clipboard.copying} data-copied={clipboard.copied}
                    aria-label="Copiar senha" title="Copiar senha" onClick={() => {
                      setGenerated(false);
                      void clipboard.copy(fields.password);
                    }}>
                    {clipboard.copied ? <Check size={18} /> : !clipboard.copying && <Copy size={17} />}
                  </button>
                </div>
              </div>
              <small id={formId + "password-hint"} aria-live="polite" data-failed={clipboard.failed}>
                {(touched.password && errors.password) || passwordHint}
              </small>
            </div>
            <fieldset className="account-profiles">
              <legend>Perfil de acesso</legend>
              <div>
                {(["rh", "admin"] as const).map(value => {
                  const Icon = profileIcons[value];
                  return (
                    <label key={value}>
                      <input type="radio" name="role" value={value} checked={role === value}
                        onChange={() => setRole(value)} aria-label={accountProfiles[value].label}
                        aria-describedby={formId + value + "-detail"} />
                      <Icon size={19} />{accountProfiles[value].label}
                      <span aria-hidden="true">{role === value && <Check size={13} strokeWidth={3} />}</span>
                      <small id={formId + value + "-detail"}>{accountProfiles[value].detail}</small>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </fieldset>
        </form>
        <AccessBadge name={fields.name.trim()} email={email} role={role} />
      </div>
      {discard && <Confirm title="Descartar alterações?" description="Os dados desta conta não serão salvos."
        confirmLabel="Descartar" onClose={() => setDiscard(false)} onConfirm={onClose} />}
    </Dialog>
  );
}
