import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name: string): string {
  if (!name) return "RH";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getDepartmentLabel(dept: string): string {
  const map: Record<string, string> = {
    diretoria: "Diretoria",
    financeiro: "Financeiro",
    marketing: "Marketing",
    projetos: "Projetos",
    rh: "Recursos Humanos",
  };
  return map[dept] || dept;
}

export function getPriorityClass(priority: string): string {
  switch (priority) {
    case "Urgente":
      return "bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-900";
    case "Alta":
      return "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-900";
    case "Média":
      return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-900";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
  }
}

export function getCategoryClass(category: string): string {
  switch (category) {
    case "urgentes":
      return "bg-red-500/10 text-red-600 border-red-200";
    case "cursos":
      return "bg-emerald-500/10 text-emerald-700 border-emerald-200";
    case "eventos":
      return "bg-purple-500/10 text-purple-700 border-purple-200";
    default:
      return "bg-amber-500/10 text-amber-700 border-amber-200";
  }
}
