"use client";

import { CalendarDays, HandHeart, House, LayoutDashboard, Megaphone, UserRound, UsersRound } from "lucide-react";
import { RhWordmark } from "@/components/rh-wordmark";
import { InstallButton } from "@/components/install-app";
import { portalLinks, SectionLink } from "@/components/section-link";

const tabs = {
  inicio: { icon: House, label: "Início" },
  time: { icon: UsersRound, label: "Time" },
  comunicados: { icon: Megaphone, label: "Mural" },
  calendario: { icon: CalendarDays, label: "Agenda" },
  "processo-seletivo": { icon: HandHeart, label: "Vagas" },
};

export function PortalHeader({ activeSection, view }: { activeSection: string; view: string }) {
  return (
    <>
      <header className="portal-header">
        <SectionLink className="skip-link" section="conteudo">Pular para o conteúdo</SectionLink>
        <div className="portal-header-inner">
          <SectionLink section="inicio" className="portal-brand"><RhWordmark withIcon /></SectionLink>
          <nav className="portal-nav" aria-label="Navegação principal">
            {portalLinks.map(({ id, label }) => (
              <SectionLink key={id} section={id} aria-current={activeSection === id ? "location" : undefined}>
                <span className="portal-nav-label">{label}</span>
              </SectionLink>
            ))}
          </nav>
          <a className="portal-panel" href="/admin">
            <LayoutDashboard size={17} aria-hidden="true" />
            Painel RH
          </a>
          <div className="phone-tools">
            <InstallButton />
            <a href="/auth" aria-label="Entrar"><UserRound size={21} aria-hidden="true" /></a>
          </div>
        </div>
      </header>
      <nav aria-label="Navegação principal" className="phone-tabs">
        {portalLinks.map(({ id }) => {
          const { icon: Icon, label } = tabs[id];
          return (
            <SectionLink key={id} section={id} aria-current={view === id ? "page" : undefined}>
              <span><Icon size={21} aria-hidden="true" /></span>
              {label}
            </SectionLink>
          );
        })}
      </nav>
    </>
  );
}
