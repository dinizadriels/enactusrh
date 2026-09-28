export type DepartmentType =
  | 'todos'
  | 'diretoria'
  | 'rh'
  | 'projetos'
  | 'marketing'
  | 'financeiro'
  | 'orientadores';

export type MemberStatus = 'Ativo' | 'Trainee' | 'Licenciado' | 'Desligado';

export interface DocumentItem {
  id: number;
  name: string;
  type: string;
  date: string;
  size: string;
  fileUrl?: string;
}

export interface FeedbackItem {
  id?: number;
  date: string;
  author: string;
  text: string;
}

export interface AttendanceInfo {
  percentage: string;
  present: number;
  total: number;
  courses?: number;
  notes: string;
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
  avatarClass?: string;
  documents: DocumentItem[];
  feedbacks: FeedbackItem[];
  attendance: AttendanceInfo;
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
  timeLocation: string;
  tag: string;
  isUrgent: boolean;
  description: string;
}

export interface POPItem {
  id: number;
  code: string;
  title: string;
  responsible: string;
  objective: string;
  steps: string[];
  documents: string;
}

export interface AuthUser {
  name: string;
  email: string;
  role: string;
}

export interface RepositoryDocItem {
  id: number;
  title: string;
  description: string;
  meta: string;
  icon: string;
  fileType: string;
  fileUrl?: string;
  linkUrl?: string;
}

export interface ProcessoEtapaItem {
  id: number;
  stepNumber: string;
  title: string;
  description: string;
  order: number;
}

export interface ProcessoAreaItem {
  id: number;
  title: string;
  description: string;
  icon: string;
  order: number;
}
