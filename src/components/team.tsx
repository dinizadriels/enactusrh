import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { PublicPortalData } from "@/lib/public-portal";
import { compareTeamMembers, TeamPrint, teamScene } from "./team-print";

type Member = PublicPortalData["members"][number] & { scene: string };

function Clothesline({ members }: { members: Member[] }) {
  const list = useRef<HTMLUListElement>(null);
  const [range, setRange] = useState({ start: 0, size: members.length });

  useEffect(() => {
    const track = list.current!;
    const card = track.firstElementChild;
    if (!card) return;
    let width = 0;
    let size = 0;
    function updateRange() {
      if (!width) return;
      const start = Math.round(track.scrollLeft / width);
      setRange(old => old.start === start && old.size === size ? old : { start, size });
    }
    const observer = new ResizeObserver(() => {
      width = card.getBoundingClientRect().width;
      if (!width) return;
      size = Math.round(track.clientWidth / width);
      updateRange();
    });
    observer.observe(track);
    observer.observe(card);
    track.addEventListener("scroll", updateRange, { passive: true });
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", updateRange);
    };
  }, []);

  function page(direction: number) {
    const track = list.current!;
    track.scrollBy({ left: direction * track.clientWidth });
  }

  const end = Math.min(range.start + range.size, members.length);
  return (
    <div className="team-line">
      <svg className="team-cord" viewBox="0 0 1200 50" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 12Q550 61 1200 13" fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      <ul ref={list} id="team-list" className="team-list" aria-label="Integrantes">
        {members.map(member => <li key={member.id}><TeamPrint {...member} /></li>)}
      </ul>
      {members.length > range.size && (
        <div className="team-navigation">
          <button type="button" aria-label="Integrantes anteriores" aria-controls="team-list" disabled={!range.start} onClick={() => page(-1)}>
            <ArrowLeft size={19} aria-hidden="true" />
          </button>
          <span aria-live="polite">
            {range.start + 1}{range.size > 1 && `–${end}`} de {members.length}
          </span>
          <button type="button" aria-label="Próximos integrantes" aria-controls="team-list" disabled={end >= members.length} onClick={() => page(1)}>
            <ArrowRight size={19} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export function Team({ members, editorialFont }: Pick<PublicPortalData, "members"> & { editorialFont: string }) {
  const [department, setDepartment] = useState("");
  const counts = new Map<string, number>();
  const prints = [...members].sort(compareTeamMembers).map((member, index) => {
    const area = member.departmentName.trim();
    if (area) counts.set(area, (counts.get(area) ?? 0) + 1);
    return { ...member, departmentName: area, scene: teamScene(index) };
  });
  const areas = [...counts.keys()].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const selected = counts.has(department) ? department : "";
  const filtered = selected ? prints.filter(member => member.departmentName === selected) : prints;

  return (
    <section id="time" tabIndex={-1} className="team" aria-labelledby="team-title">
      <div className="campus-wrap">
        <h2 id="team-title">
          Nosso <em className={editorialFont}>time.
            <svg viewBox="0 0 45 44" aria-hidden="true">
              <path fill="currentColor" d="M2 23Q1 8 8 1L12 3 6 24ZM14 28Q23 12 34 10L36 15 17 31ZM21 37Q34 31 44 34L43 39 22 41Z" />
            </svg>
          </em>
        </h2>
        {areas.length > 1 && (
          <div className="team-filters" role="group" aria-label="Filtrar integrantes por área">
            {["", ...areas].map(area => (
              <button type="button" key={area} aria-pressed={selected === area} aria-controls="team-list" onClick={() => setDepartment(area)}>
                {area || "Todas as áreas"} <span>{area ? counts.get(area) : members.length}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="sr-only" role="status">
        {filtered.length} {filtered.length === 1 ? "integrante" : "integrantes"} em {selected || "todas as áreas"}
      </p>
      {members.length ? <Clothesline key={selected} members={filtered} /> : (
        <p className="campus-wrap team-empty">Em breve, conheça os integrantes do nosso time por aqui.</p>
      )}
    </section>
  );
}
