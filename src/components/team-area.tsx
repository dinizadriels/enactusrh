import {
  BriefcaseBusiness, Coins, HandHeart, Handshake, Laptop, Lightbulb, Megaphone, Network,
  Plus, Sprout, UsersRound, type LucideIcon,
} from "lucide-react";
import type { areaIcons } from "@/lib/area-fields";
import type { ProcessoAreaItem } from "@/lib/types";
import "./team-area.css";

// Os identificadores já estão gravados nos cadastros da equipe.
const icons: Record<keyof typeof areaIcons, LucideIcon> = {
  "fas fa-users": UsersRound,
  "fas fa-hands-helping": HandHeart,
  "fas fa-bullhorn": Megaphone,
  "fas fa-coins": Coins,
  "fas fa-seedling": Sprout,
  "fas fa-lightbulb": Lightbulb,
  "fas fa-handshake": Handshake,
  "fas fa-laptop-code": Laptop,
  "fas fa-briefcase": BriefcaseBusiness,
  "fas fa-diagram-project": Network,
};

export function AreaIcon({ icon, size = 20 }: { icon: string; size?: number }) {
  const Symbol = Object.hasOwn(icons, icon) ? icons[icon as keyof typeof icons] : UsersRound;
  return <Symbol size={size} aria-hidden="true" />;
}

export function TeamArea({ area, open }: {
  area: Pick<ProcessoAreaItem, "title" | "icon" | "description">;
  open: boolean;
}) {
  return (
    <details className="team-area" open={open}>
      <summary>
        <span><AreaIcon icon={area.icon} /></span>
        {area.title}
        <Plus className="team-area-toggle" size={20} strokeWidth={2.5} aria-hidden="true" />
      </summary>
      <p>{area.description}</p>
    </details>
  );
}

export function FolderClip() {
  return (
    <svg className="folder-clip" viewBox="0 0 46 90" fill="none" strokeLinecap="round" aria-hidden="true">
      <path d="M36 21v-3a13 13 0 0 0-26 0v50a10 10 0 0 0 20 0V36a6 6 0 0 0-12 0v26" stroke="#30154b" strokeWidth="8" />
      <path d="M36 21v-3a13 13 0 0 0-26 0v50a10 10 0 0 0 20 0V36a6 6 0 0 0-12 0v26" stroke="#b792df" strokeWidth="3.5" />
    </svg>
  );
}
