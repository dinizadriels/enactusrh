import { clearPrivateBrowserCache } from "./clear-private-cache";
import {
  Member,
  Comunicado,
  EventItem,
  POPItem,
  AuthUser,
  RepositoryDocItem,
  ProcessoEtapaItem,
  ProcessoAreaItem,
} from "./types";
import {
  INITIAL_COMUNICADOS,
  INITIAL_EVENTS,
  INITIAL_PROCESSO_ETAPAS,
  INITIAL_PROCESSO_AREAS,
} from "@/data/seed-data";

const STORAGE_KEYS = {
  MEMBERS: "rh_enactus_members",
  COMUNICADOS: "rh_enactus_comunicados",
  EVENTS: "rh_enactus_events",
  POPS: "rh_enactus_pops",
  REPO_DOCS: "rh_enactus_repo_docs",
  PROCESSO_ETAPAS: "rh_enactus_processo_etapas",
  PROCESSO_AREAS: "rh_enactus_processo_areas",
  AUTH: "rh_auth",
  USER_NAME: "rh_user_name",
  USER_EMAIL: "rh_user_email",
  USER_ROLE: "rh_user_role",
};

let privateMembers: Member[] = [];
let privatePOPs: POPItem[] = [];
let privateRepositoryDocs: RepositoryDocItem[] = [];

export const AppStorage = {
  getMembers: (): Member[] => { clearPrivateBrowserCache(); return privateMembers; },
  saveMembers: (items: Member[], silent = false) => {
    clearPrivateBrowserCache();
    privateMembers = items;
    if (typeof window !== "undefined" && !silent) window.dispatchEvent(new Event("rh_storage_updated"));
  },

  getComunicados: (): Comunicado[] => {
    if (typeof window === "undefined") return INITIAL_COMUNICADOS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.COMUNICADOS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.COMUNICADOS, JSON.stringify(INITIAL_COMUNICADOS));
        return INITIAL_COMUNICADOS;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_COMUNICADOS;
    }
  },

  saveComunicados: (comunicados: Comunicado[], silent = false) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEYS.COMUNICADOS, JSON.stringify(comunicados));
    if (!silent) window.dispatchEvent(new Event("rh_storage_updated"));
  },

  getEvents: (): EventItem[] => {
    if (typeof window === "undefined") return INITIAL_EVENTS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EVENTS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(INITIAL_EVENTS));
        return INITIAL_EVENTS;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_EVENTS;
    }
  },

  saveEvents: (events: EventItem[], silent = false) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
    if (!silent) window.dispatchEvent(new Event("rh_storage_updated"));
  },

  getPOPs: (): POPItem[] => { clearPrivateBrowserCache(); return privatePOPs; },
  savePOPs: (items: POPItem[], silent = false) => {
    clearPrivateBrowserCache();
    privatePOPs = items;
    if (typeof window !== "undefined" && !silent) window.dispatchEvent(new Event("rh_storage_updated"));
  },

  getRepositoryDocs: (): RepositoryDocItem[] => { clearPrivateBrowserCache(); return privateRepositoryDocs; },
  saveRepositoryDocs: (items: RepositoryDocItem[], silent = false) => {
    clearPrivateBrowserCache();
    privateRepositoryDocs = items;
    if (typeof window !== "undefined" && !silent) window.dispatchEvent(new Event("rh_storage_updated"));
  },

  getProcessoEtapas: (): ProcessoEtapaItem[] => {
    if (typeof window === "undefined") return INITIAL_PROCESSO_ETAPAS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROCESSO_ETAPAS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.PROCESSO_ETAPAS, JSON.stringify(INITIAL_PROCESSO_ETAPAS));
        return INITIAL_PROCESSO_ETAPAS;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_PROCESSO_ETAPAS;
    }
  },

  saveProcessoEtapas: (etapas: ProcessoEtapaItem[], silent = false) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEYS.PROCESSO_ETAPAS, JSON.stringify(etapas));
    if (!silent) window.dispatchEvent(new Event("rh_storage_updated"));
  },

  getProcessoAreas: (): ProcessoAreaItem[] => {
    if (typeof window === "undefined") return INITIAL_PROCESSO_AREAS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROCESSO_AREAS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.PROCESSO_AREAS, JSON.stringify(INITIAL_PROCESSO_AREAS));
        return INITIAL_PROCESSO_AREAS;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_PROCESSO_AREAS;
    }
  },

  saveProcessoAreas: (areas: ProcessoAreaItem[], silent = false) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEYS.PROCESSO_AREAS, JSON.stringify(areas));
    if (!silent) window.dispatchEvent(new Event("rh_storage_updated"));
  },

  resetAll: () => {
    if (typeof window === "undefined") return;
    privateMembers = [];
    privatePOPs = [];
    privateRepositoryDocs = [];
    clearPrivateBrowserCache();
    localStorage.setItem(STORAGE_KEYS.COMUNICADOS, JSON.stringify(INITIAL_COMUNICADOS));
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(INITIAL_EVENTS));

    window.dispatchEvent(new Event("rh_storage_updated"));
  },

  // Autenticação
  login: (user: string, pass: string): boolean => {
    if (typeof window === "undefined") return false;
    const userLower = user.trim().toLowerCase();
    const passTrim = pass.trim();

    const isCamilly =
      (userLower === "camilly.meira" ||
        userLower === "camilly" ||
        userLower === "camilly.meira@enactus.org.br" ||
        userLower === "camilly.meira@unimetrocamp.edu.br") &&
      passTrim === "270361Cc";

    const isGeneral =
      (userLower.includes("rh") ||
        userLower.includes("admin") ||
        userLower.includes("enactus")) &&
      (passTrim === "270361Cc" || passTrim === "enactus2026" || passTrim === "rh123");

    if (isCamilly || isGeneral) {
      sessionStorage.setItem(STORAGE_KEYS.AUTH, "true");
      sessionStorage.setItem(
        STORAGE_KEYS.USER_NAME,
        isCamilly ? "Camilly Meira" : "Liderança de RH"
      );
      sessionStorage.setItem(
        STORAGE_KEYS.USER_EMAIL,
        userLower.includes("@") ? userLower : "camilly.meira@enactus.org.br"
      );
      sessionStorage.setItem(
        STORAGE_KEYS.USER_ROLE,
        "Diretora de Recursos Humanos & Gente"
      );
      return true;
    }
    return false;
  },

  saveAuthUser: (user: { name: string; email: string; role: string }) => {
    if (typeof window === "undefined") return;
    sessionStorage.setItem(STORAGE_KEYS.AUTH, "true");
    sessionStorage.setItem(STORAGE_KEYS.USER_NAME, user.name);
    sessionStorage.setItem(STORAGE_KEYS.USER_EMAIL, user.email);
    sessionStorage.setItem(STORAGE_KEYS.USER_ROLE, user.role);
    window.dispatchEvent(new Event("rh_storage_updated"));
  },

  getAuthUser: (): AuthUser | null => {
    if (typeof window === "undefined") return null;
    const isAuth = sessionStorage.getItem(STORAGE_KEYS.AUTH);
    if (!isAuth) return null;
    return {
      name: sessionStorage.getItem(STORAGE_KEYS.USER_NAME) || "Camilly Meira",
      email: sessionStorage.getItem(STORAGE_KEYS.USER_EMAIL) || "rh.unimetrocamp@enactus.org.br",
      role: sessionStorage.getItem(STORAGE_KEYS.USER_ROLE) || "Diretoria de Recursos Humanos",
    };
  },

  logout: () => {
    privateMembers = [];
    privatePOPs = [];
    privateRepositoryDocs = [];
    clearPrivateBrowserCache();
    if (typeof window === "undefined") return;
    sessionStorage.removeItem(STORAGE_KEYS.AUTH);
    sessionStorage.removeItem(STORAGE_KEYS.USER_NAME);
    sessionStorage.removeItem(STORAGE_KEYS.USER_EMAIL);
    sessionStorage.removeItem(STORAGE_KEYS.USER_ROLE);
    window.dispatchEvent(new Event("rh_storage_updated"));
  },

  isAuthenticated: (): boolean => {
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem(STORAGE_KEYS.AUTH) === "true";
  }
};
