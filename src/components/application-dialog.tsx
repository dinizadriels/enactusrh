"use client";

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Check, Send, X } from "lucide-react";
import { useDialogAccessibility } from "@/lib/use-dialog-accessibility";
import { submitApplicationAction } from "@/app/actions/recruitment";
import { applicationErrors, type ApplicationFields, type PublicVacancy } from "@/lib/recruitment";
import { VacancyDetails } from "./vacancy-details";
import { closePortalDialog } from "./portal-motion";
import "./application-dialog.css";

const inputs = [
  { name: "name", label: "Nome completo", type: "text", placeholder: "Seu nome e sobrenome", autoComplete: "name", maxLength: 100 },
  { name: "course", label: "Curso", type: "text", placeholder: "Ex. Administração", autoComplete: "off", maxLength: 120 },
  { name: "email", label: "E-mail", type: "email", placeholder: "nome@exemplo.com", autoComplete: "email", maxLength: 254 },
  { name: "phone", label: "WhatsApp com DDD", type: "tel", placeholder: "(19) 99999-9999", autoComplete: "tel", maxLength: 24 },
] as const;

type ApplicationDialogProps = { vacancy: PublicVacancy; onClose: () => void };

export function ApplicationDialog({ vacancy, onClose }: ApplicationDialogProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [fields, setFields] = useState<ApplicationFields>({
    name: "", course: "", email: "", phone: "", motivation: "", consent: false,
  });
  const [checked, setChecked] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");
  const [sent, setSent] = useState(false);
  const close = () => { if (!pending) closePortalDialog(dialog.current, onClose); };
  const errors: Partial<Record<keyof ApplicationFields, string>> = checked ? applicationErrors(fields) : {};

  useDialogAccessibility(dialog, true);

  useLayoutEffect(() => {
    if (sent) dialog.current?.querySelector<HTMLElement>("[role=status]")?.focus();
    else if (failure) dialog.current?.querySelector<HTMLElement>("[role=alert]")?.focus();
  }, [sent, failure]);

  function fieldProps(name: keyof ApplicationFields) {
    return {
      name,
      id: id + name,
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? id + name + "-error" : undefined,
    };
  }

  function errorFor(name: keyof ApplicationFields) {
    return errors[name] && <small id={id + name + "-error"} className="application-error">{errors[name]}</small>;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || dialog.current?.hasAttribute("data-leaving")) return;
    const form = event.currentTarget;
    setFailure("");
    setChecked(true);
    const issues = applicationErrors(fields);
    const invalid = (["name", "course", "email", "phone", "motivation", "consent"] as const).find(key => issues[key]);
    if (invalid) {
      const field = form.elements.namedItem(invalid);
      if (field instanceof HTMLElement) requestAnimationFrame(() => field.focus());
      return;
    }

    const data = new FormData(form);
    setPending(true);
    try {
      const result = await submitApplicationAction(data);
      if (result.success) setSent(true);
      else setFailure(result.message);
    } catch {
      setFailure("Não foi possível confirmar o envio. Confira a conexão e tente de novo.");
    } finally {
      setPending(false);
    }
  }

  return (
    <dialog className="application-dialog" aria-labelledby={sent ? id + "success" : id + "vacancy"}
      ref={dialog} onCancel={event => { event.preventDefault(); close(); }}>
      {!sent && <div className="application-toolbar">Inscrição</div>}
      <button type="button" aria-label="Fechar" className="application-close" onClick={close} disabled={pending}>
        <X size={21} aria-hidden="true" />
      </button>
      {sent ? (
        <div className="application-success" role="status" tabIndex={-1}>
          <span><Check size={31} strokeWidth={2.6} aria-hidden="true" /></span>
          <h3 id={id + "success"}>Inscrição enviada<span>.</span></h3>
          <p>O RH vai analisar a inscrição para <strong>{vacancy.title}</strong> e usar os dados informados para entrar em contato.</p>
          <p>Vale a primeira inscrição de cada e-mail para esta vaga.</p>
          <button className="campus-button" type="button" onClick={close}>Voltar às vagas</button>
        </div>
      ) : (
        <div className="application-body">
          <VacancyDetails {...vacancy} titleId={id + "vacancy"} />
          <form onSubmit={submit} noValidate aria-labelledby={id + "form"}>
            <input type="hidden" name="vacancyId" value={vacancy.id} />
            <h3 id={id + "form"}>Sua inscrição<span>.</span></h3>
            <p>Vale a primeira inscrição por e-mail para cada vaga.</p>
            <fieldset disabled={pending}>
              {inputs.map(({ name, label, ...props }) => (
                <div className="application-field" key={name}>
                  <label htmlFor={id + name}>{label}</label>
                  <input {...props} {...fieldProps(name)} required value={fields[name]}
                    onChange={event => setFields({ ...fields, [name]: event.target.value })} />
                  {errorFor(name)}
                </div>
              ))}
              <div className="application-field">
                <label htmlFor={id + "motivation"}>Por que quer participar? <span>(opcional)</span></label>
                <textarea {...fieldProps("motivation")} rows={3} maxLength={1000} value={fields.motivation}
                  placeholder="Conte o que chamou sua atenção nessa vaga."
                  onChange={event => setFields({ ...fields, motivation: event.target.value })} />
                {errorFor("motivation")}
              </div>
              <div className="application-consent">
                <input type="checkbox" {...fieldProps("consent")} checked={fields.consent} required
                  onChange={event => setFields({ ...fields, consent: event.target.checked })} />
                <label htmlFor={id + "consent"}>Estou ciente de que o RH da Enactus UniMetrocamp usará meus dados para avaliar a inscrição e entrar em contato sobre esta seleção.</label>
                {errorFor("consent")}
              </div>
              {failure && <p className="application-failure" role="alert" tabIndex={-1}>{failure}</p>}
              <button type="submit" className="campus-button" aria-busy={pending}>
                {pending ? "Enviando…" : <>Enviar inscrição <Send size={17} aria-hidden="true" /></>}
              </button>
            </fieldset>
          </form>
        </div>
      )}
    </dialog>
  );
}
