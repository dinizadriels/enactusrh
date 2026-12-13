"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarClock, Check, CircleAlert, Download, LockKeyhole, Send } from "lucide-react";
import { submitSignedPdf } from "@/app/actions/public-signatures";
import { PdfUpload, PdfViewer } from "@/app/admin/library-pdf";
import { editorial } from "@/app/fonts";

type Props = {
  code: string;
  title: string;
  description: string;
  deadline: string;
  fileUrl: string;
};

const steps = [
  { id: "read", label: "Termo" },
  { id: "gov", label: "Assinar" },
  { id: "send", label: "Enviar" },
] as const;
type Step = typeof steps[number]["id"];

export function SignatureForm({ code, title, description, deadline, fileUrl }: Props) {
  const [step, setStep] = useState<Step>("read");
  const previousStep = useRef(step);
  const [file, setFile] = useState({ url: "", name: "", size: "" });
  const [reading, setReading] = useState(false);
  const [usedSigner, setUsedSigner] = useState(false);
  const [sending, setSending] = useState(false);
  const [received, setReceived] = useState(false);
  const [error, setError] = useState("");
  const receipt = useRef<HTMLHeadingElement>(null);
  const original = !!file.url && file.url === fileUrl;
  const warning = original ? "Este é o PDF original. Envie a cópia assinada que você baixou do GOV.BR." : error;
  const canSend = !!file.url && !original && !reading && !sending;

  useEffect(() => {
    if (received) receipt.current?.focus();
  }, [received]);

  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    window.scrollTo({ top: 0, behavior: "instant" });
    document.getElementById("sign-" + step)?.focus({ preventScroll: true });
  }, [step]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) return;

    setError("");
    setSending(true);
    try {
      const result = await submitSignedPdf(code, file.url);
      if (result.success) {
        setFile({ url: "", name: "", size: "" });
        setReceived(true);
      } else {
        setError(result.error || "Não foi possível receber o PDF. Confira o arquivo e tente de novo.");
      }
    } catch {
      setError("Não conseguimos confirmar o envio. Confira a conexão e tente novamente.");
    } finally {
      setSending(false);
    }
  }

  if (received) {
    return (
      <section className="sign-notice" role="status">
        <Check size={34} aria-hidden="true" />
        <h1 ref={receipt} tabIndex={-1}>PDF recebido<span>.</span></h1>
        <p>O RH da Enactus vai conferir sua assinatura no documento <strong>{title}</strong>.</p>
        <p>Guarde sua cópia assinada. Você já pode fechar esta página.</p>
      </section>
    );
  }

  return (
    <>
      <div className="sign-heading">
        <h1>Assinatura de <em className={editorial.className}>termo.</em></h1>
        {deadline && <span className="sign-date">
          <CalendarClock size={17} aria-hidden="true" />
          Envie até <time dateTime={deadline}>{deadline.split("-").reverse().join("/")}</time>
        </span>}
      </div>

      <nav className="sign-progress" aria-label="Etapas da assinatura">
        {steps.map(({ id, label }, index) => (
          <button key={id} type="button" disabled={sending} aria-controls={"stage-" + id}
            aria-current={step === id ? "step" : undefined}
            onClick={() => setStep(id)}>
            <span aria-hidden="true">{index + 1}</span>{label}
          </button>
        ))}
      </nav>

      <div className="sign-steps" data-step={step}>
        <section id="stage-read" className="sign-model" aria-labelledby="sign-read">
          <h2 id="sign-read" tabIndex={-1}><span>01</span>Leia e baixe o termo</h2>
          <h3>{title}</h3>
          {description && <p>{description}</p>}
          <PdfViewer fileUrl={fileUrl} fileName={title} />
          <div className="sign-dock">
            <button type="button" onClick={() => setStep("send")}>Já assinei</button>
            <button type="button" className="sign-next" onClick={() => setStep("gov")}>
              Continuar <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </section>

        <div className="sign-actions">
          <section id="stage-gov" aria-labelledby="sign-gov">
            <h2 id="sign-gov" tabIndex={-1}><span>02</span>Assine pelo GOV.BR</h2>
            <p className="sign-term">{title}</p>
            <p>Acesse o assinador com sua conta <strong>prata ou ouro</strong>. Selecione o PDF do termo e siga as instruções para assinar.</p>
            <a className="sign-button sign-out" href="https://assinador.iti.br/" target="_blank"
              onClick={() => setUsedSigner(true)}
              rel="noopener noreferrer" referrerPolicy="no-referrer">
              Abrir assinador GOV.BR <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <p className="sign-tip" data-highlight={usedSigner && !file.url}>
              <Download size={17} aria-hidden="true" />
              <span>Use o botão de download do GOV.BR e volte aqui. A opção “Imprimir em PDF” remove a assinatura.</span>
            </p>
            <div className="sign-dock">
              <button type="button" onClick={() => setStep("read")}><ArrowLeft size={17} aria-hidden="true" /> Voltar</button>
              <button type="button" className="sign-next" onClick={() => setStep("send")}>
                Já assinei <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </section>

          <form id="stage-send" onSubmit={send} aria-labelledby="sign-send" data-ready={!!file.url && !warning}>
            <h2 id="sign-send" tabIndex={-1}><span>03</span>Envie o PDF assinado</h2>
            <p className="sign-term">{title}</p>
            <PdfUpload fileUrl={file.url} fileName={file.name} size={file.size} disabled={sending} invalid={original}
              onReading={setReading} onChange={(url, name, size) => {
                setError("");
                setFile({ url, name, size });
              }} />
            {warning && <p className="rh-lib-error sign-warning" role="alert" id="sign-warning">
              <CircleAlert size={16} aria-hidden="true" />{warning}
            </p>}
            <div className="sign-dock">
              <button type="button" disabled={sending} onClick={() => setStep("gov")}>
                <ArrowLeft size={17} aria-hidden="true" /> Voltar
              </button>
              <button type="submit" className="sign-button sign-submit" aria-busy={sending} disabled={!canSend}
                aria-describedby={warning ? "sign-warning" : undefined}>
                {!sending && !reading && <Send size={17} aria-hidden="true" />}
                {sending ? "Enviando…" : reading ? "Lendo arquivo…" : "Enviar ao RH"}
              </button>
            </div>
            <span className="sr-only" role="status">{sending ? "Enviando o PDF ao RH…" : ""}</span>
            <p className="sign-privacy"><LockKeyhole size={14} aria-hidden="true" />Só o RH pode consultar seu envio.</p>
          </form>
        </div>
      </div>
    </>
  );
}
