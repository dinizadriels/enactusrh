import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { InstallButton } from "@/components/install-app";
import { RhWordmark } from "@/components/rh-wordmark";
import { editorial } from "../fonts";
import { AuthForm } from "./auth-form";
import "./auth.css";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Acesso ao painel de Recursos Humanos da Enactus UniMetrocamp Wyden, em Campinas.",
};

export default function AuthPage() {
  return (
    <div className="auth-scene">
      <header className="auth-header">
        <Link href="/" className="auth-brand" aria-label="RH Enactus. Página inicial"><RhWordmark withIcon /></Link>
        <Link href="/" className="auth-back" aria-label="Voltar ao portal">
          <ArrowLeft size={17} aria-hidden="true" />
          <span>Voltar<span> ao portal</span></span>
        </Link>
        <InstallButton className="auth-install" />
      </header>

      <main className="auth-badge" aria-labelledby="auth-title">
        <div className="auth-strap" aria-hidden="true" />
        <div className="auth-body">
          <h1 id="auth-title">
            Painel <em className={editorial.className}>RH.</em>
          </h1>
          <p>Entre com sua conta do time.</p>
          <AuthForm />
        </div>
        <div className="auth-campus">
          <img src="/logo-enactus-brasil.svg" alt="" width={33} height={35} />
          <p><strong>Enactus UniMetrocamp Wyden</strong>Campinas, SP</p>
        </div>
      </main>
    </div>
  );
}
