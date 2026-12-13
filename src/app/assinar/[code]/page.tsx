import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { CalendarOff, MapPin } from "lucide-react";
import { getPublicTerm } from "@/app/actions/public-signatures";
import { RhWordmark } from "@/components/rh-wordmark";
import { SignatureForm } from "./signature-form";
import "./signature.css";

export const metadata: Metadata = {
  title: "Assinatura de termo",
  description: "Leia o termo, assine pelo GOV.BR e envie o PDF para o RH da Enactus UniMetrocamp.",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

const unavailable = {
  expired: "Prazo encerrado",
  closed: "Coleta encerrada",
  missing: "Termo indisponível",
};

export default async function SignaturePage({ params }: { params: Promise<{ code: string }> }) {
  await connection();
  const { code } = await params;
  const term = await getPublicTerm(code);

  return (
    <div className="sign-page">
      <header className="sign-brand">
        <Link href="/" aria-label="RH Enactus. Página inicial"><RhWordmark withIcon /></Link>
        <span className="sign-campus"><MapPin size={16} />UniMetrocamp<span> Wyden · Campinas</span></span>
      </header>
      <main>
        {term.status === "open" ? (
          <SignatureForm key={code} code={code} title={term.title} description={term.description}
            deadline={term.deadline} fileUrl={term.fileUrl} />
        ) : (
          <section className="sign-notice">
            <CalendarOff size={34} aria-hidden="true" />
            <h1>{unavailable[term.status]}<span>.</span></h1>
            <p>{term.status === "missing"
              ? "Confira o endereço recebido ou peça o link do termo ao RH da Enactus."
              : "Este termo não recebe mais envios. Se ainda precisa entregar o seu, fale com o RH da Enactus."}</p>
          </section>
        )}
      </main>
    </div>
  );
}
