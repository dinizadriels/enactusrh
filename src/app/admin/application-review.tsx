import { useState } from "react";
import { Check, ExternalLink, GraduationCap, Mail, MessageCircle, RotateCcw, X } from "lucide-react";
import { reviewApplicationAction } from "@/app/actions/recruitment";
import type { ApplicationRecord, VacancySummary } from "@/lib/recruitment";
import { Avatar, Dialog, DialogCancel, useWorkspace } from "./workspace";

type Status = ApplicationRecord["status"];

export const statusLabels = {
  PENDING: "Pendente", APPROVED: "Aprovada", DECLINED: "Não aprovada",
} satisfies Record<Status, string>;

export function ApplicationStatus({ status }: { status: Status }) {
  const color = { PENDING: "amber", APPROVED: "green", DECLINED: "gray" }[status];
  return <span key={status} className={"rh-pill " + color}>{statusLabels[status]}</span>;
}

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo",
});

function invitation(item: ApplicationRecord, vacancy: VacancySummary) {
  const first = item.name.split(/\s+/)[0];
  const next = vacancy.groupUrl
    ? "Entre no grupo do processo seletivo por este link " + vacancy.groupUrl
    : "Vamos combinar os próximos passos por aqui?";
  return "Oi, " + first + "! Aqui é o RH da Enactus UniMetrocamp. Sua inscrição para a vaga de " +
    vacancy.title + " foi aprovada!\n\n" + next;
}

type Props = {
  item: ApplicationRecord;
  vacancy: VacancySummary;
  onReviewed: (item: ApplicationRecord) => void;
  onClose: () => void;
};

export function ApplicationReview({ item, vacancy, onReviewed, onClose }: Props) {
  const { busy, save } = useWorkspace();
  const [message, setMessage] = useState(() => invitation(item, vacancy));
  const [deciding, setDeciding] = useState<Status>();
  const pending = item.status === "PENDING";
  const approved = item.status === "APPROVED";
  const phone = item.phone.replace(/^(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3");
  const whatsApp = "https://wa.me/55" + item.phone;

  async function decide(status: Status) {
    if (busy || deciding) return;
    const feedback = {
      APPROVED: "Inscrição aprovada.", DECLINED: "Inscrição marcada como não aprovada.",
      PENDING: "Inscrição devolvida à fila de análise.",
    };
    setDeciding(status);
    try {
      const result = await save(() => reviewApplicationAction(item.id, item.status, status), feedback[status]);
      if (result?.success) onReviewed(result.data);
    } finally {
      setDeciding(undefined);
    }
  }

  return (
    <Dialog className="selection-review" title={<>Ficha de inscrição<span aria-hidden="true">.</span></>}
      description={vacancy.title + (vacancy.area ? " · " + vacancy.area : "")}
      onClose={onClose}
      footer={pending ? (
        <>
          <button className="rh-btn secondary" disabled={busy} aria-busy={deciding === "DECLINED"} onClick={() => decide("DECLINED")}>
            {deciding === "DECLINED" ? "Salvando…" : <><X size={17} />Não aprovar</>}
          </button>
          <button className="rh-btn" disabled={busy} aria-busy={deciding === "APPROVED"} onClick={() => decide("APPROVED")}>
            {deciding === "APPROVED" ? "Aprovando…" : <><Check size={18} />Aprovar inscrição</>}
          </button>
        </>
      ) : (
        <>
          <button className="rh-btn ghost" disabled={busy} aria-busy={deciding === "PENDING"} onClick={() => decide("PENDING")}>
            {deciding === "PENDING" ? "Reabrindo…" : <><RotateCcw size={16} />Reabrir análise</>}
          </button>
          <DialogCancel className="rh-btn">Concluir</DialogCancel>
        </>
      )}>
      <div className="selection-person-card">
        <Avatar name={item.name} />
        <div><h3>{item.name}</h3><p><GraduationCap size={16} />{item.course}</p></div>
        <ApplicationStatus status={item.status} />
      </div>
      <div className="selection-contacts">
        <a href={"mailto:" + encodeURIComponent(item.email).replace("%40", "@")}><Mail size={17} />{item.email}</a>
        <a href={whatsApp} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} />{phone}</a>
      </div>
      {item.motivation && <div className="selection-motivation">
        <h4>Por que quer participar?</h4>
        <p>{item.motivation}</p>
      </div>}
      <p className="selection-history">
        Inscrição recebida em {dateFormat.format(new Date(item.consentAt))}.
        {item.reviewedAt && <> {statusLabels[item.status]}{item.reviewer && " por " + item.reviewer} em {dateFormat.format(new Date(item.reviewedAt))}.</>}
      </p>
      {approved ? (
        <div className="selection-contact">
          <label className="rh-field">{vacancy.groupUrl ? "Convite para o grupo" : "Mensagem para a pessoa aprovada"}
            <textarea rows={6} maxLength={1500} value={message} onChange={event => setMessage(event.target.value)} />
          </label>
          <div>
            <p>Confira e envie pelo WhatsApp.</p>
            <a href={whatsApp + "?text=" + encodeURIComponent(message.trim())} className="rh-btn secondary small"
              target="_blank" rel="noopener noreferrer">Abrir WhatsApp <ExternalLink size={15} /></a>
          </div>
        </div>
      ) : (
        <p className="selection-notice" key={item.status}>{pending
          ? "Ao aprovar, você poderá revisar uma mensagem e enviá-la pelo WhatsApp."
          : "Nenhuma mensagem foi enviada. Você pode reabrir a análise para alterar a decisão."}</p>
      )}
    </Dialog>
  );
}
