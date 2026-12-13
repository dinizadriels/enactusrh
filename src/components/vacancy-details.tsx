import { UsersRound } from "lucide-react";
import type { PublicVacancy } from "@/lib/recruitment";
import "./vacancy-details.css";

type VacancyDetailsProps = Pick<PublicVacancy, "title" | "area" | "description"> & { titleId?: string };

export function VacancyDetails({ title, area, description, titleId }: VacancyDetailsProps) {
  return (
    <div className="vacancy-details">
      <span><UsersRound size={15} aria-hidden="true" />{area.trim() || "Enactus UniMetrocamp"}</span>
      <h3 id={titleId}>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
