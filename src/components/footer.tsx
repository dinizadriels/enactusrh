import React from "react";
import Link from "next/link";
import { SectionLink } from "@/components/section-link";
import Image from "next/image";
import { Heart, ExternalLink, Shield } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#20232A] text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="relative h-12 w-48 bg-white/5 p-2 rounded-lg">
              <Image
                src="/logo-rh-enactus-clean.svg"
                alt="RH Enactus UniMetrocamp"
                fill
                className="object-contain"
              />
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Recursos Humanos e Gestão de Pessoas do Time Enactus UniMetrocamp Wyden. Formando líderes cidadãos que impactam positivamente a sociedade.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-amber-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Alinhado aos 17 ODS da ONU
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 tracking-wide font-sans">
              Navegação do Portal
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <SectionLink section="inicio" className="hover:text-[#FFC222] transition-colors">
                  Início
                </SectionLink>
              </li>
              <li>
                <SectionLink section="comunicados" className="hover:text-[#FFC222] transition-colors">
                  Mural de Comunicados
                </SectionLink>
              </li>
              <li>
                <SectionLink section="time" className="hover:text-[#FFC222] transition-colors">
                  Gestão de integrantes
                </SectionLink>
              </li>
              <li>
                <SectionLink section="processo-seletivo" className="hover:text-[#FFC222] transition-colors">
                  Processo Seletivo 2026
                </SectionLink>
              </li>
              <li>
                <SectionLink section="calendario" className="hover:text-[#FFC222] transition-colors">
                  Cronograma & Eventos
                </SectionLink>
              </li>
            </ul>
          </div>

          {/* Institutional Links */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 tracking-wide font-sans">
              Rede & Parcerias
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="https://enactus.org.br"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFC222] flex items-center gap-1.5 transition-colors"
                >
                  Enactus Brasil
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://enactus.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFC222] flex items-center gap-1.5 transition-colors"
                >
                  Enactus Worldwide
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.wyden.com.br/unimetrocamp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFC222] flex items-center gap-1.5 transition-colors"
                >
                  UniMetrocamp Wyden
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* RH Area */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 tracking-wide font-sans">
              Área Administrativa
            </h4>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Acesso restrito à equipe de RH e às pessoas autorizadas.
            </p>
            <Link
              href="/auth"
              className="inline-flex items-center gap-2 bg-[#6F1476] hover:bg-[#5A0E60] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md hover:shadow-purple-900/40"
            >
              <Shield className="w-4 h-4 text-[#FFC222]" />
              Acesso Restrito do RH
            </Link>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; 2026 <strong>RH Enactus UniMetrocamp Wyden</strong>. Todos os direitos reservados.
          </p>
          <p className="flex items-center gap-1">
            Desenvolvido com <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> para os líderes do futuro.
          </p>
        </div>
      </div>
    </footer>
  );
}
