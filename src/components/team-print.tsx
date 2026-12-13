import "./team-print.css";

const scenes = ["estacao", "voo", "jardim", "cidade", "bicicleta"];
type TeamEntry = { id: number; name: string };
export function compareTeamMembers(a: TeamEntry, b: TeamEntry) {
  return a.name.localeCompare(b.name, "pt-BR") || a.id - b.id;
}

export function teamScene(index: number) {
  return scenes[index % scenes.length];
}

type PrintProps = { name: string; role: string; departmentName: string; scene: string };

export function TeamPrint({ name, role, departmentName, scene }: PrintProps) {
  const parts = name.trim().split(/\s+/);
  const initials = (parts[0].slice(0, 1) + (parts.length > 1 ? parts.at(-1)![0] : "")).toUpperCase();
  return (
    <div className="team-print">
      <div className="team-art" data-scene={scene} aria-hidden="true">
        <svg viewBox="0 0 240 164"><use href={`/varal.svg#${scene}`} /></svg>
        <b>{initials}</b>
      </div>
      <h3>{name || "Nome do integrante"}</h3>
      {role && <p>{role}</p>}
      {departmentName && <strong>{departmentName}</strong>}
      <svg className="team-peg" viewBox="0 0 22 60" aria-hidden="true">
        <use href="/varal.svg#pregador" />
      </svg>
    </div>
  );
}
