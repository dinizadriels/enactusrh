"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, FolderOpen } from "lucide-react";
import type { ProcessoAreaItem } from "@/lib/types";
import type { PublicVacancy } from "@/lib/recruitment";
import { FolderClip, TeamArea } from "./team-area";
import { phoneQuery } from "./section-link";
import { ApplicationDialog } from "./application-dialog";

type RecruitmentProps = {
  areas: ProcessoAreaItem[];
  vacancies: PublicVacancy[];
  editorialFont: string;
  instagram: string;
};

type FolderProps = Pick<RecruitmentProps, "areas" | "vacancies" | "instagram"> & {
  onOpen: (vacancy: PublicVacancy) => void;
};

function RecruitmentFolder({ areas, vacancies, instagram, onOpen }: FolderProps) {
  const [showAreas, setShowAreas] = useState(false);
  const areasVisible = showAreas && areas.length > 0;
  return (
    <div className="area-folder">
      <div className="folder-tabs" role="group" aria-label="Processo seletivo">
        {areas.length ? (
          <>
            <button type="button" aria-pressed={!areasVisible} onClick={() => setShowAreas(false)}>
              Vagas{vacancies.length > 0 && <span>{vacancies.length}</span>}
            </button>
            <button type="button" aria-pressed={areasVisible} onClick={() => setShowAreas(true)}>Áreas do time</button>
          </>
        ) : <h3>Vagas</h3>}
      </div>
      {areasVisible ? (
        <ul key="areas" aria-label="Áreas do time">
          {areas.map((area, index) => (
            <li key={area.id}>
              <TeamArea area={area} open={index === 0} />
            </li>
          ))}
        </ul>
      ) : vacancies.length ? (
        <ul key="vacancies" className="vacancy-list" aria-label="Vagas abertas">
          {vacancies.map(vacancy => (
            <li key={vacancy.id}>
              <button type="button" aria-haspopup="dialog" onClick={() => onOpen(vacancy)}>
                <span>
                  {vacancy.area && <small>{vacancy.area}</small>}
                  <strong>{vacancy.title}</strong>
                </span>
                <span>Ver vaga <ArrowUpRight size={18} aria-hidden="true" /></span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="vacancies-empty">
          <FolderOpen size={30} aria-hidden="true" />
          <strong>Nenhuma vaga aberta no momento.</strong>
          <a href={instagram} target="_blank" rel="noopener noreferrer">
            Acompanhar no Instagram <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      )}
      <FolderClip />
    </div>
  );
}

export function Recruitment({ vacancies, areas, editorialFont, instagram }: RecruitmentProps) {
  const [selected, setSelected] = useState<PublicVacancy | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const url = new URL(window.location.href);
    const id = url.searchParams.get("vaga");
    if (!id) return;
    const vacancy = vacancies.find(item => String(item.id) === id);
    document.getElementById("processo-seletivo")?.scrollIntoView({ behavior: "instant" });
    setSelected(vacancy ?? null);
    setUnavailable(!vacancy);
    url.searchParams.delete("vaga");
    if (window.matchMedia(phoneQuery).matches) url.searchParams.set("secao", "processo-seletivo");
    window.history.replaceState(null, "", url);
  }, [vacancies]);
  return (
    <section id="processo-seletivo" className="recruitment" tabIndex={-1} aria-labelledby="recruitment-title">
      <div className="campus-wrap">
        <div className="recruitment-intro">
          <h2 id="recruitment-title">
            Processo{" "}
            <em className={editorialFont}>
              seletivo.
              <svg viewBox="0 0 326 23" fill="currentColor" aria-hidden="true">
                <path d="M2 17Q150-9 319 10q12 3 2 5C219 5 124 8 13 22Z" />
                <path d="M65 22Q162 5 271 16q-91-4-198 7Z" />
              </svg>
            </em>
          </h2>
          <p>
            {unavailable && <strong role="status">A vaga deste link não está mais disponível. </strong>}
            {vacancies.length
              ? "Escolha uma vaga e envie sua inscrição ao RH da Enactus UniMetrocamp."
              : "As próximas vagas da Enactus UniMetrocamp serão publicadas aqui."}
          </p>
        </div>
        <RecruitmentFolder areas={areas} vacancies={vacancies} instagram={instagram}
          onOpen={vacancy => { setSelected(vacancy); setUnavailable(false); }} />
      </div>
      {selected && <ApplicationDialog vacancy={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
