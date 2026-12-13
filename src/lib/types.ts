import type { MemberCustomField } from "@/lib/member-fields";

export type DepartmentType =
  | 'todos'
  | 'diretoria'
  | 'rh'
  | 'projetos'
  | 'marketing'
  | 'financeiro'
  | 'orientadores';

export const memberStatuses = ["Ativo", "Desligado"] as const;
export type MemberStatus = typeof memberStatuses[number];

export interface DocumentItem {
  id: number;
  signed?: boolean;
  name: string;
  type: string;
  date: string;
  size: string;
  fileUrl?: string;
}

export interface Member {
  id: number;
  name: string;
  role: string;
  department: DepartmentType;
  departmentName: string;
  course: string;
  semester: string;
  entryDate: string;
  collegeEntryDate?: string;
  birthDate?: string;
  rg?: string;
  cpf?: string;
  raca?: string;
  genero?: string;
  orientacaoSexual?: string;
  deficiencia?: string;
  hobby: string;
  curiosity: string;
  status: MemberStatus;
  email: string;
  phone: string;
  linkedin: string;
  address?: string;
  profession?: string;
  nationality?: string;
  customFields?: MemberCustomField[];
  avatarClass?: string;
  documents: DocumentItem[];
}

export type ComunicadoCategory = 'geral' | 'urgentes' | 'cursos' | 'eventos';
export type ComunicadoPriority = 'Normal' | 'Média' | 'Alta' | 'Urgente';

export interface Comunicado {
  id: number;
  title: string;
  category: ComunicadoCategory;
  categoryName: string;
  date: string;
  priority: ComunicadoPriority;
  author: string;
  authorAvatar: string;
  summary: string;
  content: string;
}

export interface EventItem {
  id: number;
  title: string;
  day: string;
  month: string;
  year?: number | null;
  timeLocation: string;
  tag: string;
  isUrgent: boolean;
  description: string;
}

export interface AuthUser {
  name: string;
  email: string;
  role: string;
}

export interface RepositoryDocItem {
  id: number;
  updatedAt?: string;
  title: string;
  description: string;
  meta: string;
  icon: string;
  fileType: string;
  fileUrl?: string;
  linkUrl?: string;
}

export interface ProcessoAreaItem {
  id: number;
  title: string;
  description: string;
  icon: string;
  order: number;
}
