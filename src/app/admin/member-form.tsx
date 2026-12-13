import { useEffect, useId, useRef, useState, type FormEvent, type InputHTMLAttributes } from "react";
import {
  ContactRound, Eye, EyeOff, GraduationCap, Info, LockKeyhole, Pencil, UserRound, UserRoundPlus, Check,
} from "lucide-react";
import { saveMemberAction } from "@/app/actions/crud";
import { compareTeamMembers, TeamPrint, teamScene } from "@/components/team-print";
import { memberFieldErrors, memberFieldLimits, type MemberTab } from "@/lib/member-fields";
import type { Member, MemberStatus } from "@/lib/types";
import { AdditionalFields, type DraftField, fieldName } from "./member-additional-fields";
import { avatarColors, departments, personalFields, statuses } from "./people-fields";
import { Avatar, Confirm, Dialog, DialogCancel, useWorkspace } from "./workspace";
import "./member-form.css";

const tabs = [
  { key: "team", label: "Time", icon: UserRound },
  { key: "contact", label: "Contato", icon: ContactRound },
  { key: "study", label: "Formação", icon: GraduationCap },
  { key: "private", label: "Pessoais", icon: LockKeyhole },
] as const;

type Field = Exclude<keyof Member, "id" | "documents" | "customFields">;
type Props = { member?: Member; onClose: () => void; onSaved: () => void };
type Issue = { tab: MemberTab; field: string; message: string };
const privateKeys = ["birthDate", "rg", "cpf", "address", "profession", "nationality", ...personalFields.map(field => field.name)] as const;

function validBirth(value: string, today: string) {
  const [day, month, year] = value.split("/").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return /^\d{2}\/\d{2}\/\d{4}$/.test(value) && date.getUTCDate() === day && date.getUTCMonth() === month - 1
    && date.getUTCFullYear() === year && value.split("/").reverse().join("") <= today.split("/").reverse().join("");
}

function formatInput(key: Field, input: HTMLInputElement) {
  const text = input.value;
  if (input.selectionStart !== text.length) return text;
  const digits = text.replace(/\D/g, "");
  if (key === "birthDate") {
    return digits.slice(0, 8).replace(/^(\d{2})(\d+)/, "$1/$2").replace(/^(\d{2}\/\d{2})(\d+)/, "$1/$2");
  }
  if (key === "cpf") {
    return digits.slice(0, 11).replace(/^(\d{3})(\d+)/, "$1.$2")
      .replace(/^(\d{3}\.\d{3})(\d+)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }
  if (key === "rg") {
    return text.replace(/[^0-9Xx]/g, "").toUpperCase().slice(0, 9)
      .replace(/^(\d{2})(.+)$/, "$1.$2").replace(/^(\d{2}\.\d{3})(.+)$/, "$1.$2")
      .replace(/^(\d{2}\.\d{3}\.\d{3})(.)$/, "$1-$2");
  }
  return text;
}

function TeamPreview({ name, role, area, visible, id }: {
  name: string; role: string; area: string; visible: boolean; id?: number;
}) {
  const { data } = useWorkspace();
  const candidate = { name, id: id ?? Number.MAX_SAFE_INTEGER };
  const index = data.members.filter(row => row.id !== id && row.status === "Ativo"
    && compareTeamMembers(row, candidate) < 0).length;
  const Icon = visible ? Eye : EyeOff;
  return (
    <aside className="enroll-preview" aria-label="Prévia no portal" data-visible={visible}>
      <div className="enroll-preview-content">
        <div className="enroll-preview-header">
          <span><Icon size={17} aria-hidden="true" />Prévia no portal</span>
          <span className={"rh-pill " + (visible ? "green" : "gray")}>{visible ? "Visível" : "Oculto"}</span>
        </div>
        <div className="enroll-line">
          <svg className="enroll-cord" viewBox="0 0 500 47" preserveAspectRatio="none" aria-hidden="true">
            <path d="M-2 8 Q212 58 502 7" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          <div className="enroll-print">
            <TeamPrint name={name} role={role || "Cargo ou função"} departmentName={area || "Área"}
              scene={teamScene(index)} />
          </div>
        </div>
        <p role="status">{visible
          ? <>Só o nome, o cargo e a área aparecem na seção <strong>Nosso time</strong>.</>
          : <>O cadastro fica disponível apenas no painel do RH.</>}
        </p>
      </div>
    </aside>
  );
}

export function PersonForm({ member, onClose, onSaved }: Props) {
  const { busy, save, today, data } = useWorkspace();
  const formId = useId();
  const form = useRef<HTMLFormElement>(null);
  const [tab, setTab] = useState<MemberTab>("team");
  const [changes, setChanges] = useState<Partial<Record<Field, string>>>({});
  const originalFields = member?.customFields ?? [];
  const [extras, setExtras] = useState<DraftField[]>(() => originalFields.map((item, id) => ({ ...item, id })));
  const nextId = useRef(extras.length);
  const [discard, setDiscard] = useState(false);
  const [preview, setPreview] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const initial = (key: Field) => member?.[key] ?? (key === "status" ? "Ativo" : "");
  const field = (key: Field) => changes[key] ?? initial(key);
  const value = (key: Field) => field(key).trim();
  const changed = (key: Field) => field(key) !== initial(key);
  const extrasChanged = extras.length !== originalFields.length || extras.some((item, index) => {
    const original = originalFields[index];
    return item.tab !== original.tab || item.label !== original.label || item.value !== original.value;
  });
  const dirty = extrasChanged || (Object.keys(changes) as Field[]).some(changed);
  const change = (key: Field, next: string) => setChanges(prev => ({ ...prev, [key]: next }));
  const department = value("department") as keyof typeof departments;
  const departmentName = member?.department === department ? member.departmentName : departments[department];
  const status = value("status") as MemberStatus;
  const visible = status === "Ativo";
  const color = field("avatarClass");
  const link = value("linkedin").replace(/^(?=(?:www\.)?linkedin\.com\/)/i, "https://");
  const email = value("email");
  const duplicate = tab === "contact" && changed("email") && email && data.members.some(other =>
    other.id !== member?.id && other.email.trim().toLowerCase() === email.toLowerCase());

  const issues: Issue[] = [];
  if (!value("name")) issues.push({ tab: "team", field: "name", message: "Informe o nome do integrante." });
  if (!value("role")) issues.push({ tab: "team", field: "role", message: "Informe o cargo ou a função." });
  if (!department) issues.push({ tab: "team", field: "department", message: "Escolha uma área." });
  if (email && changed("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    issues.push({ tab: "contact", field: "email", message: "Confira o endereço de e-mail." });
  }
  if (link && changed("linkedin") && (!/^https?:\/\//i.test(link) || !URL.canParse(link))) {
    issues.push({ tab: "contact", field: "linkedin", message: "Informe o link completo do perfil." });
  }
  if (value("birthDate") && changed("birthDate") && !validBirth(value("birthDate"), today)) {
    issues.push({ tab: "private", field: "birthDate", message: "Use uma data válida até hoje, em DD/MM/AAAA." });
  }
  memberFieldErrors(extras).forEach((errors, index) => {
    const item = extras[index];
    for (const part of ["label", "value"] as const) {
      if (errors[part]) issues.push({ tab: item.tab, field: fieldName(item.id, part), message: errors[part] });
    }
  });

  useEffect(() => {
    if (!dirty) return;
    function guard(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);

  function close() {
    if (busy) return;
    if (dirty) setDiscard(true);
    else onClose();
  }

  function focusField(name: string) {
    requestAnimationFrame(() => {
      const target = form.current?.elements.namedItem(name);
      if (target instanceof HTMLElement) target.focus();
    });
  }

  function addField() {
    const id = nextId.current++;
    setExtras(prev => [...prev, { id, tab, label: "", value: "", editingName: true }]);
    focusField(fieldName(id, "label"));
  }

  function errorFor(key: string) {
    return attempted ? issues.find(issue => issue.field === key)?.message : undefined;
  }

  function input(key: Field, label: string, props: InputHTMLAttributes<HTMLInputElement> = {}) {
    const error = errorFor(key);
    return (
      <label className="rh-field">
        <span>{label}{props.required && <span className="enroll-star" aria-hidden="true"> *</span>}</span>
        <input {...props} name={key} value={field(key)} aria-label={label}
          data-autofocus={key === "name" ? "" : undefined}
          aria-invalid={!!error} aria-describedby={error ? formId + key : undefined}
          onChange={event => change(key, formatInput(key, event.currentTarget))} />
        {error && <span className="enroll-error" id={formId + key}>{error}</span>}
      </label>
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (issues.length) {
      const first = issues[0];
      setAttempted(true);
      setPreview(false);
      setTab(first.tab);
      focusField(first.field);
      return;
    }
    // Envie apenas os dados pessoais alterados.
    const personal = Object.fromEntries(privateKeys.filter(changed).map(key => [key, value(key)]));
    const customFields = extrasChanged
      ? extras.map(({ tab, label, value }) => ({ tab, label, value }))
      : undefined;
    const result = await save(() => saveMemberAction({
      id: member?.id, name: value("name"), role: value("role"), department, departmentName,
      status: member && !changed("status") ? undefined : status,
      avatarClass: color, entryDate: value("entryDate"), email, phone: value("phone"),
      linkedin: changed("linkedin") ? link : value("linkedin"), course: value("course"), semester: value("semester"),
      collegeEntryDate: value("collegeEntryDate"), hobby: value("hobby"), curiosity: value("curiosity"), ...personal, customFields,
    }), member ? "Dados atualizados." : "Integrante cadastrado.");
    if (result) onSaved();
  }

  return (
    <Dialog immediateClose={dirty} className={"enroll" + (preview ? " is-preview" : "")}
      title={<>{member ? "Editar integrante" : "Novo integrante"}<span aria-hidden="true">.</span></>}
      onClose={close} footer={<>
        {!member && <span className="enroll-help"><Info size={16} aria-hidden="true" />
          O cadastro não cria uma conta de acesso.
        </span>}
        <button className="rh-btn secondary enroll-mobile" type="button" disabled={busy} onClick={() => setPreview(!preview)}>
          {preview ? <><Pencil size={16} />Editar</> : <><Eye size={16} />Prévia</>}
        </button>
        <DialogCancel className="rh-btn ghost enroll-cancel" />
        <button className="rh-btn" type="submit" form={formId} disabled={busy} aria-busy={busy}>
          {member ? <Check size={17} /> : <UserRoundPlus size={17} />}
          {busy ? "Salvando…" : member ? "Salvar alterações" : "Salvar integrante"}
        </button>
      </>}>
      <div className="enroll-split">
        <form id={formId} ref={form} autoComplete="off" onSubmit={submit} noValidate>
          <fieldset disabled={busy}>
            <div className="enroll-tabs" role="group" aria-label="Seções do cadastro">
              {tabs.map(({ key, label, icon: Icon }) => (
                <button type="button" key={key} aria-pressed={key === tab} onClick={() => {
                  setTab(key);
                  form.current?.closest(".rh-dialog-body")?.scrollTo(0, 0);
                }}>
                  <Icon size={17} aria-hidden="true" />{label}
                  {attempted && issues.some(i => i.tab === key) && <span aria-label="Campos a revisar" />}
                </button>
              ))}
            </div>
            {tab === "team" && (
              <div className="enroll-fields">
                {input("name", "Nome completo", { required: true, placeholder: "Nome e sobrenome" })}
                <div className="rh-pair">
                  {input("role", "Cargo ou função", { required: true, placeholder: "Ex. Assessor de projetos" })}
                  <label className="rh-field">
                    <span>Área<span className="enroll-star" aria-hidden="true"> *</span></span>
                    <select name="department" value={department} required aria-label="Área" aria-invalid={!!errorFor("department")}
                      aria-describedby={errorFor("department") ? formId + "department" : undefined}
                      onChange={event => change("department", event.target.value)}>
                      <option value="" disabled>Selecione a área</option>
                      {member && !Object.hasOwn(departments, member.department) &&
                        <option value={member.department}>{member.departmentName}</option>}
                      {Object.entries(departments).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                    </select>
                    {errorFor("department") && <span id={formId + "department"} className="enroll-error">{errorFor("department")}</span>}
                  </label>
                </div>
                <fieldset className="enroll-status">
                  <legend>Situação<span role="status">{visible ? "Visível em Nosso time" : "Oculto no portal"}</span></legend>
                  <div>
                    {statuses.map(option => (
                      <label key={option} data-status={option}>
                        <input type="radio" name="status" value={option} checked={option === status} onChange={() => change("status", option)} />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="rh-pair enroll-bottom">
                  {input("entryDate", "Entrada no time", { placeholder: "Mês e ano" })}
                  <fieldset className="enroll-colors">
                    <legend>Avatar no painel</legend>
                    <div>
                      {Object.entries(avatarColors).map(([id, label]) => (
                        <label key={id} title={label} className="people-portrait" data-color={id}>
                          <input type="radio" name="avatarClass" aria-label={label} value={id} checked={color === id}
                            onChange={() => change("avatarClass", id)} />
                          {value("name") ? <Avatar name={value("name")} /> : <span className="rh-avatar"><UserRound size={17} /></span>}
                        </label>
                      ))}
                      {color && !Object.hasOwn(avatarColors, color) && <span>Cor atual</span>}
                    </div>
                  </fieldset>
                </div>
              </div>
            )}
            {tab === "contact" && (
              <div className="enroll-fields">
                <p className="enroll-note">Contatos opcionais para uso interno do RH.</p>
                {input("email", "E-mail", { type: "email", placeholder: "nome@exemplo.com" })}
                {duplicate && <p className="enroll-warning" role="status">Outro integrante já usa este e-mail. Confira se o cadastro está duplicado.</p>}
                {input("phone", "Telefone ou WhatsApp", { type: "tel", placeholder: "(19) 00000-0000" })}
                {input("address", "Endereço", { maxLength: memberFieldLimits.address, placeholder: "Rua, número, complemento, bairro e cidade" })}
                {input("linkedin", "LinkedIn", { type: "url", placeholder: "https://www.linkedin.com/in/…" })}
              </div>
            )}
            {tab === "study" && (
              <div className="enroll-fields">
                {input("course", "Curso de graduação", { placeholder: "Ex. Administração" })}
                <div className="rh-pair">
                  {input("semester", "Semestre ou período", { placeholder: "Ex. 4º semestre" })}
                  {input("collegeEntryDate", "Ingresso na faculdade", { placeholder: "Mês e ano" })}
                </div>
                {input("profession", "Profissão", { maxLength: memberFieldLimits.profession, placeholder: "Ex. Analista de projetos" })}
                <div className="rh-pair">
                  <label className="rh-field">Interesses
                    <textarea name="hobby" rows={3} value={field("hobby")} onChange={e => change("hobby", e.target.value)} />
                  </label>
                  <label className="rh-field">Curiosidade ou ponto forte
                    <textarea name="curiosity" rows={3} value={field("curiosity")} onChange={e => change("curiosity", e.target.value)} />
                  </label>
                </div>
              </div>
            )}
            {tab === "private" && (
              <div className="enroll-fields">
                <p className="enroll-note"><LockKeyhole size={16} />Dados opcionais, visíveis apenas para quem tem acesso ao painel.</p>
                <div className="people-trio">
                  {input("birthDate", "Nascimento", { inputMode: "numeric", placeholder: "DD/MM/AAAA" })}
                  {input("rg", "RG", { placeholder: "00.000.000-0" })}
                  {input("cpf", "CPF", { inputMode: "numeric", placeholder: "000.000.000-00" })}
                </div>
                {input("nationality", "Nacionalidade", { maxLength: memberFieldLimits.nationality, placeholder: "Ex. Brasileira" })}
                <div className="rh-pair">
                  {personalFields.map(({ name, label, choices }) => (
                    <label key={name} className="rh-field">{label}
                      <select name={name} value={field(name)} onChange={event => change(name, event.target.value)}>
                        <option value="">Não informado</option>
                        {member?.[name] && !choices.some(choice => choice === member[name]) && <option>{member[name]}</option>}
                        {choices.map(choice => <option key={choice}>{choice}</option>)}
                      </select>
                    </label>
                  ))}
                </div>
              </div>
            )}
            <AdditionalFields fields={extras.filter(item => item.tab === tab)} errorFor={errorFor}
              onAdd={addField} onChange={(id, patch) => {
                setExtras(prev => prev.map(item => item.id === id ? { ...item, ...patch } : item));
                if (patch.editingName && patch.label === undefined) focusField(fieldName(id, "label"));
              }}
              onRemove={id => setExtras(prev => prev.filter(item => item.id !== id))} />
          </fieldset>
        </form>
        <TeamPreview name={value("name")} role={value("role")} area={departmentName} visible={visible} id={member?.id} />
      </div>
      {discard && <Confirm title="Descartar alterações?" description="Os dados que você ainda não salvou serão perdidos."
        onClose={() => setDiscard(false)} onConfirm={onClose} confirmLabel="Descartar" />}
    </Dialog>
  );
}
