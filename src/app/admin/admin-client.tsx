"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleAlert } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { clearPrivateBrowserCache } from "@/lib/clear-private-cache";
import { pageTitle } from "@/lib/page-title";
import type { AuthUser } from "@/lib/types";
import { dismissLayer, Notice, resolveTab, tabTitle, tabUrl, Workspace, type AdminTab, type DeskData, type Notification } from "./workspace";
import "./workspace.css";
import "./desk.css";
import { Overview } from "./overview";
import { PeoplePanel } from "./people";
import { LibraryPanel } from "./library";
import { SignaturesPanel } from "./signatures";
import { EventsPanel, NoticesPanel } from "./publishing";
import { RecruitmentPanel } from "./recruitment-panel";
import { AccountsPanel } from "@/components/accounts-panel";
import { BottomNav, Finder, SideNav, TopBar } from "./navigation";
import "./motion.css";
import "./mobile.css";

type Props = { initialUser: AuthUser; initialDbData: DeskData | null; initialTab?: string; today: string };

const panels = {
  inicio: Overview,
  integrantes: PeoplePanel,
  modelos: LibraryPanel,
  assinaturas: SignaturesPanel,
  comunicados: NoticesPanel,
  cronograma: EventsPanel,
  processo: RecruitmentPanel,
  contas: AccountsPanel,
};

function MobileNav({ close, logout }: { close: () => void; logout: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const dismiss = () => dismissLayer(ref.current, close);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const desktop = window.matchMedia("(min-width: 1000px)");
    const onResize = () => { if (desktop.matches) close(); };
    desktop.addEventListener("change", onResize);
    return () => { desktop.removeEventListener("change", onResize); dialog.close(); };
  }, [close]);

  return (
    <dialog className="desk-mobile" ref={ref} aria-label="Menu do painel"
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}
      onCancel={event => { event.preventDefault(); dismiss(); }}>
      <SideNav logout={logout} close={dismiss} />
    </dialog>
  );
}

export function AdminClient({ initialUser: user, initialDbData: data, initialTab, today }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState(() => resolveTab(initialTab, user.role));
  const [intent, setIntent] = useState("");
  const [overlay, setOverlay] = useState<"menu" | "search" | null>(null);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [busy, setBusy] = useState(false);
  const [retrying, retry] = useTransition();
  const [leaving, setLeaving] = useState(false);
  const saving = useRef(false);
  const sequence = useRef(0);
  const dismissNotice = useCallback(() => setNotification(null), []);
  const content = useRef<HTMLElement>(null);
  const current = resolveTab(tab, user.role);
  const Panel = panels[current];
  const closeOverlay = useCallback(() => setOverlay(null), []);
  const clearIntent = useCallback(() => setIntent(""), []);
  const notify = useCallback((text: string, type: Notification["type"] = "success") => {
    setNotification({ text, type, id: ++sequence.current });
  }, []);

  useEffect(() => {
    if (!notification) return;
    const timer = window.setTimeout(() => setNotification(null), notification.type === "error" ? 6500 : 3200);
    return () => window.clearTimeout(timer);
  }, [notification]);

  useEffect(() => {
    document.title = pageTitle(tabTitle(current));
  }, [current, data]);

  const navigate = useCallback((target: AdminTab, action = "") => {
    setOverlay(null);
    setNotification(null);
    setTab(target);
    setIntent(action);
    window.scrollTo({ top: 0, behavior: "instant" });
    if (!action) requestAnimationFrame(() => content.current?.focus({ preventScroll: true }));
  }, []);

  const go = useCallback((target: AdminTab, action = "") => {
    const allowed = resolveTab(target, user.role);
    const url = tabUrl(allowed);
    if (location.pathname + location.search !== url) window.history.pushState(null, "", url);
    navigate(allowed, action);
  }, [navigate, user.role]);

  useEffect(() => {
    clearPrivateBrowserCache();
    function back() {
      navigate(resolveTab(new URLSearchParams(location.search).get("tab"), user.role));
    }
    function find(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && !document.querySelector("dialog[open]")) {
        event.preventDefault();
        setOverlay("search");
      }
    }
    window.addEventListener("popstate", back);
    window.addEventListener("keydown", find);
    return () => {
      window.removeEventListener("popstate", back);
      window.removeEventListener("keydown", find);
    };
  }, [navigate, user.role]);

  // As ações revalidam /admin. As listas vêm sempre do servidor, inclusive após uma edição.
  async function save<T extends { success: boolean }>(action: () => Promise<T>, message: string): Promise<T | null> {
    if (saving.current) return null;
    saving.current = true;
    setBusy(true);
    setNotification(null);
    try {
      const result = await action();
      if (!result.success) {
        notify("message" in result && typeof result.message === "string"
          ? result.message : "Não foi possível salvar a alteração. Confira os dados e tente novamente.", "error");
        return null;
      }
      notify(message);
      return result;
    } catch {
      notify("Falha na conexão. Confira se a alteração foi salva antes de tentar de novo.", "error");
      return null;
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  async function logout() {
    if (busy) return;
    setLeaving(true);
    setBusy(true);
    try {
      await logoutAction();
      clearPrivateBrowserCache();
      for (const key of ["rh_auth", "rh_user_name", "rh_user_email", "rh_user_role"]) sessionStorage.removeItem(key);
      window.location.replace("/auth");
    } catch {
      setLeaving(false);
      setBusy(false);
      setOverlay(null);
      notify("Não foi possível sair. Tente novamente.", "error");
    }
  }

  if (!data) return (
    <main className="rh-desk desk-error">
      <CircleAlert size={34} />
      <h1>Não foi possível carregar o painel.</h1>
      <p>Os registros estão indisponíveis no momento.</p>
      <button className="rh-btn" aria-busy={retrying} disabled={retrying} onClick={() => retry(() => router.refresh())}>
        {retrying ? "Carregando…" : "Tentar de novo"}
      </button>
      <Link href="/">Voltar ao portal</Link>
    </main>
  );

  return (
    <Workspace.Provider value={{ data, user, today, tab: current, intent, go, clearIntent, busy, leaving, save, notify, notification, dismissNotice }}>
      <div className="rh-desk" data-waiting={busy || undefined}>
        {busy && <div className="rh-progress desk-progress" role="status">
          <span className="sr-only">{leaving ? "Saindo do painel…" : "Salvando alterações…"}</span>
        </div>}
        <aside className="desk-sidebar"><SideNav logout={logout} /></aside>
        <TopBar menu={() => setOverlay("menu")} search={() => setOverlay("search")} />
        <main key={current} className="desk-main" ref={content} tabIndex={-1}>
          <Panel />
        </main>
        <BottomNav menu={() => setOverlay("menu")} open={overlay === "menu"} />
        {overlay === "menu" && <MobileNav close={closeOverlay} logout={logout} />}
        {overlay === "search" && <Finder close={closeOverlay} />}
        <Notice />
      </div>
    </Workspace.Provider>
  );
}
