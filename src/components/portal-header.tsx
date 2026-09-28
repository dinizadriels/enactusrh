"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, LogOut, Menu, X } from "lucide-react";
import type { AuthUser } from "@/lib/types";

const links = [
  { id: "inicio", label: "Início" },
  { id: "comunicados", label: "Comunicados" },
  { id: "pastas", label: "Nosso time" },
  { id: "calendario", label: "Agenda" },
  { id: "processo-seletivo", label: "Faça parte" },
];

export function PortalHeader({ activeSection, user, onLogout }: {
  activeSection: string;
  user: AuthUser | null;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) document.getElementById("portal-navigation")?.querySelector<HTMLAnchorElement>("a")?.focus();
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) { setOpen(false); toggle.current?.focus(); }
    };
    const media = window.matchMedia("(min-width: 1100px)");
    const resize = () => { if (media.matches) setOpen(false); };
    document.addEventListener("keydown", close);
    media.addEventListener("change", resize);
    return () => { document.removeEventListener("keydown", close); media.removeEventListener("change", resize); };
  }, [open]);

  return (
    <header className="portal-header">
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <div className="container portal-header-inner">
        <a href="#inicio" className="portal-brand" onClick={() => setOpen(false)}>
          <img src="/logo-rh-enactus-clean.svg" alt="RH Enactus UniMetrocamp" width="152" height="48" />
        </a>
        <nav className={`portal-nav ${open ? "is-open" : ""}`} id="portal-navigation" aria-label="Navegação principal">
          {links.map(({ id, label }) => (
            <a key={id} href={`#${id}`} aria-current={activeSection === id ? "location" : undefined} onClick={() => setOpen(false)}>{label}</a>
          ))}
          <Link className="portal-access" href={user ? "/admin" : "/login"} onClick={() => setOpen(false)}>
            {user ? "Meu painel" : "Acesso RH"}<ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          {user && <button className="portal-signout" aria-label="Encerrar sessão" onClick={onLogout}><LogOut size={18} /></button>}
        </nav>
        <button ref={toggle} className="portal-menu-toggle" aria-expanded={open} aria-controls="portal-navigation" aria-label={open ? "Fechar menu" : "Abrir menu"} onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}
