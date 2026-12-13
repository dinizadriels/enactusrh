"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { SectionLink } from "@/components/section-link";
import Image from "next/image";
import { AppStorage } from "@/lib/storage";
import {
  Menu,
  X,
  ExternalLink,
  ShieldCheck,
  UserCheck,
  Calendar,
  Users,
  Megaphone,
  Briefcase
} from "lucide-react";

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuth, setIsAuth] = useState(false);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const checkAuth = () => {
      const user = AppStorage.getAuthUser();
      setIsAuth(!!user);
      if (user) setUserName(user.name);
    };
    checkAuth();
    window.addEventListener("rh_storage_updated", checkAuth);
    return () => window.removeEventListener("rh_storage_updated", checkAuth);
  }, []);

  return (
    <>
      {/* Top Bar Institucional */}
      <div className="bg-[#20232A] text-slate-300 text-xs py-2 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="bg-[#FFC222] text-[#20232A] font-bold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider">
              Portal Interno
            </span>
            <span className="hidden sm:inline text-slate-400">
              Recursos Humanos • Time Enactus UniMetrocamp Wyden
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <a
              href="https://enactus.org.br"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FFC222] flex items-center gap-1 transition-colors"
            >
              Enactus Brasil
              <ExternalLink className="w-3 h-3" />
            </a>

            {isAuth ? (
              <Link
                href="/admin"
                className="flex items-center gap-1.5 font-semibold text-[#FFC222] hover:underline"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Painel RH ({userName.split(" ")[0]})
              </Link>
            ) : (
              <Link
                href="/auth"
                className="flex items-center gap-1.5 text-slate-200 hover:text-white font-medium transition-colors"
              >
                <UserCheck className="w-3.5 h-3.5" />
                Acesso Restrito RH
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo Area */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative h-12 w-48 sm:w-56 transition-transform group-hover:scale-[1.02]">
              <Image
                src="/logo-rh-enactus.svg"
                alt="Logo RH Enactus UniMetrocamp"
                fill
                priority
                className="object-contain object-left"
              />
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            <SectionLink
              section="inicio"
              className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-[#6F1476] hover:bg-purple-50/50 transition-colors"
            >
              Início
            </SectionLink>
            <SectionLink
              section="comunicados"
              className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-[#6F1476] hover:bg-purple-50/50 transition-colors"
            >
              Comunicados
            </SectionLink>
            <SectionLink
              section="time"
              className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-[#6F1476] hover:bg-purple-50/50 transition-colors"
            >
              Integrantes
            </SectionLink>
            <SectionLink
              section="processo-seletivo"
              className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-[#6F1476] hover:bg-purple-50/50 transition-colors"
            >
              Processo Seletivo
            </SectionLink>
            <SectionLink
              section="calendario"
              className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-[#6F1476] hover:bg-purple-50/50 transition-colors"
            >
              Calendário
            </SectionLink>
          </nav>

          {/* Action CTA */}
          <div className="hidden md:flex items-center gap-3">
            {isAuth ? (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 bg-[#6F1476] hover:bg-[#5A0E60] text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md shadow-purple-900/10 transition-all hover:shadow-lg hover:-translate-y-0.5"
              >
                <ShieldCheck className="w-4 h-4 text-[#FFC222]" />
                Painel Administrativo
              </Link>
            ) : (
              <Link
                href="/auth"
                className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-sm font-bold transition-all hover:shadow-md"
              >
                Login RH
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
              aria-label="Abrir menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 pt-3 pb-6 space-y-1 shadow-xl animate-in slide-in-from-top-2">
            <SectionLink
              section="inicio"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Início
            </SectionLink>
            <SectionLink
              section="comunicados"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Megaphone className="w-4 h-4 text-[#6F1476]" />
              Comunicados
            </SectionLink>
            <SectionLink
              section="time"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Users className="w-4 h-4 text-[#6F1476]" />
              Integrantes & Pastas Digitais
            </SectionLink>
            <SectionLink
              section="processo-seletivo"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Briefcase className="w-4 h-4 text-[#6F1476]" />
              Processo Seletivo
            </SectionLink>
            <SectionLink
              section="calendario"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Calendar className="w-4 h-4 text-[#6F1476]" />
              Calendário de Eventos
            </SectionLink>

            <div className="pt-3 border-t border-slate-100">
              {isAuth ? (
                <Link
                  href="/admin"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full bg-[#6F1476] text-white py-2.5 rounded-xl font-bold text-sm"
                >
                  <ShieldCheck className="w-4 h-4 text-[#FFC222]" />
                  Acessar Painel de Gestão do RH
                </Link>
              ) : (
                <Link
                  href="/auth"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full bg-slate-900 text-white py-2.5 rounded-xl font-bold text-sm"
                >
                  Acesso Restrito RH
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
