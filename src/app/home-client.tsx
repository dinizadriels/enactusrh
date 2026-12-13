"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PhoneOverview } from "@/components/phone-overview";
import { editorial } from "./fonts";
import { ArrowRight, ArrowUpRight, CheckCheck, MapPin } from "lucide-react";
import { Agenda } from "@/components/agenda";
import { PortalFooter } from "@/components/portal-footer";
import { PortalHeader } from "@/components/portal-header";
import { observePortalSections } from "@/components/portal-motion";
import { Recruitment } from "@/components/recruitment";
import { Team } from "@/components/team";
import { phoneQuery, portalLinks, restorePortalSection, SectionLink } from "@/components/section-link";
import { NoticeBoard, NoticeDialog, NoticeStrip } from "@/components/notice-board";
import { clearPrivateBrowserCache } from "@/lib/clear-private-cache";
import type { Comunicado } from "@/lib/types";
import type { PublicPortalData } from "@/lib/public-portal";
import "./campus.css";
import "@/components/portal-motion.css";
import "./phone.css";

const instagram = "https://www.instagram.com/enactusunimetrocampwyden";

function CampusCover() {
  return (
    <section id="inicio" className="campus-cover" tabIndex={-1} aria-labelledby="cover-title">
      <img
        className="cover-skyline"
        src="/campinas.svg"
        alt="Desenho de Campinas com a torre da Estação Cultura e a fachada da UniMetrocamp"
        width={1600}
        height={840}
        fetchPriority="high"
      />
      <div className="cover-copy">
        <p className="campus-name">
          <MapPin size={15} aria-hidden="true" /> UniMetrocamp Wyden · Campinas
        </p>
        <h1 id="cover-title">
          Portal do time{" "}
          <em className={editorial.className}>
            Enactus.
            <svg viewBox="0 0 402 28" fill="currentColor" aria-hidden="true">
              <path d="M4 17C74 5 173 1 247 3c65 1 130 8 151 15 5 2 4 4-3 3C283 7 155 6 22 25L1 24Z" />
              <path d="M94 24c88-16 193-14 253-5-57-2-132-5-199 2l-51 6Z" />
            </svg>
          </em>
        </h1>
        <p className="cover-description">Confira os avisos, a agenda e as vagas do processo seletivo do nosso time.</p>
        <div className="cover-actions">
          <SectionLink section="comunicados" className="campus-button">
            Ver comunicados <ArrowRight size={18} aria-hidden="true" />
          </SectionLink>
          <SectionLink section="time">
            Conheça o time <ArrowUpRight size={18} aria-hidden="true" />
          </SectionLink>
        </div>
      </div>
    </section>
  );
}

type HomeClientProps = { initialDbData: PublicPortalData | null; today: string };

export function HomeClient({ initialDbData, today }: HomeClientProps) {
  const { members = [], comunicados = [], events = [], processoAreas = [], vacancies = [] } = initialDbData ?? {};
  const [activeSection, setActiveSection] = useState("inicio");
  const [selected, setSelected] = useState<Comunicado | null>(null);
  const [readIds, setReadIds] = useState<number[]>([]);
  const [acknowledged, setAcknowledged] = useState<number | null>(null);
  const portal = useRef<HTMLDivElement>(null);
  const params = useSearchParams();
  const requested = params.get("vaga") ? "processo-seletivo" : params.get("secao");
  const view = portalLinks.find(link => link.id === (requested === "pastas" ? "time" : requested))?.id ?? "inicio";
  const previousView = useRef(view);
  const [agendaTarget, setAgendaTarget] = useState({ id: 0, key: 0 });

  useLayoutEffect(() => {
    if (previousView.current === view) return;
    previousView.current = view;
    if (!window.matchMedia(phoneQuery).matches) return;
    setSelected(null);
    window.scrollTo({ top: 0, behavior: "instant" });
    document.getElementById(view)?.focus({ preventScroll: true });
  }, [view]);

  useEffect(() => observePortalSections(portal.current!), []);

  useEffect(() => {
    if (acknowledged === null) return;
    const timer = window.setTimeout(() => setAcknowledged(null), 2600);
    return () => window.clearTimeout(timer);
  }, [acknowledged]);

  useEffect(() => {
    clearPrivateBrowserCache();
    const phone = window.matchMedia(phoneQuery);
    const sections = portalLinks.map(({ id }) => document.getElementById(id));
    let frame = 0;
    function updateSection() {
      frame = 0;
      if (phone.matches) return;
      // Em telas altas, a última seção pode terminar antes de alcançar o cabeçalho.
      if (window.scrollY > 0 && Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight) {
        setActiveSection(portalLinks[portalLinks.length - 1].id);
        return;
      }
      const visible = sections.findLast(section => section && section.getBoundingClientRect().top <= 155);
      setActiveSection(visible?.id ?? "inicio");
    }
    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(updateSection);
    }
    function onOrientationChange() {
      if (phone.matches) {
        const current = document.querySelector(".portal-nav [aria-current]")?.getAttribute("href");
        if (current) window.history.replaceState(null, "", current);
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        restorePortalSection();
        scheduleUpdate();
      }
    }
    phone.addEventListener("change", onOrientationChange);
    restorePortalSection();
    updateSection();
    window.addEventListener("hashchange", restorePortalSection);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      phone.removeEventListener("change", onOrientationChange);
      window.removeEventListener("hashchange", restorePortalSection);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <div className="campus" ref={portal} data-view={view}>
      <PortalHeader activeSection={activeSection} view={view} />
      <main id="conteudo" tabIndex={-1}>
        <CampusCover />
        <PhoneOverview notices={comunicados} events={events} today={today} vacancies={vacancies.length}
          failed={!initialDbData} onOpen={setSelected} readIds={readIds}
          onEvent={item => setAgendaTarget(prev => ({ id: item.id, key: prev.key + 1 }))} />
        <NoticeStrip notices={comunicados} onOpen={setSelected} />
        <Team members={members} editorialFont={editorial.className} />
        <NoticeBoard notices={comunicados} onOpen={setSelected} readIds={readIds} />
        <Agenda key={agendaTarget.key} initialEventId={agendaTarget.id} events={events} today={today} editorialFont={editorial.className} />
        <Recruitment
          vacancies={vacancies}
          areas={processoAreas}
          editorialFont={editorial.className}
          instagram={instagram}
        />
      </main>
      <PortalFooter editorialFont={editorial.className} instagram={instagram} year={today.slice(-4)} />
      <div role="status" aria-atomic="true">
        {acknowledged !== null && !selected && (
          <p className="notice-acknowledged" key={acknowledged}>
            <CheckCheck size={18} aria-hidden="true" /> Comunicado marcado como lido.
          </p>
        )}
      </div>
      {selected && (
        <NoticeDialog
          notice={selected}
          read={readIds.includes(selected.id)}
          onClose={() => setSelected(null)}
          onRead={() => {
            if (!readIds.includes(selected.id)) setReadIds([...readIds, selected.id]);
            setAcknowledged(selected.id);
            setSelected(null);
          }}
        />
      )}
    </div>
  );
}
