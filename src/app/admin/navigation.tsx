import { useState, type KeyboardEvent } from "react";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, CalendarDays, ChevronRight, Ellipsis, FolderOpen, House, LogOut, Megaphone,
  Menu, PenLine, Plus, Search, ShieldCheck, UserRoundPlus, UsersRound, X, type LucideIcon,
} from "lucide-react";
import { RhWordmark } from "@/components/rh-wordmark";
import { InstallButton } from "@/components/install-app";
import { Avatar, Dialog, matches, sections, tabUrl, useWorkspace, type AdminTab } from "./workspace";

const icons: Record<AdminTab, LucideIcon> = {
  inicio: House, integrantes: UsersRound, comunicados: Megaphone, cronograma: CalendarDays,
  modelos: FolderOpen, assinaturas: PenLine, processo: UserRoundPlus, contas: ShieldCheck,
};
const groups: { title: string; tabs: AdminTab[] }[] = [
  { title: "Gestão", tabs: ["inicio", "integrantes", "modelos", "assinaturas"] },
  { title: "Portal", tabs: ["comunicados", "cronograma", "processo"] },
  { title: "Administração", tabs: ["contas"] },
];

const dock: { tab: AdminTab; label: string }[] = [
  { tab: "inicio", label: "Início" },
  { tab: "integrantes", label: "Pessoas" },
  { tab: "modelos", label: "Biblioteca" },
  { tab: "processo", label: "Vagas" },
];

function TabLink({ id, compact }: { id: AdminTab; compact?: string }) {
  const { tab, go } = useWorkspace();
  const Icon = icons[id];
  return (
    <a href={tabUrl(id)} aria-current={tab === id ? "page" : undefined}
      className={!compact && dock.some(item => item.tab === id) ? "desk-in-dock" : undefined}
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        go(id);
      }}>
      <Icon size={compact ? 21 : 19} strokeWidth={1.9} aria-hidden="true" />
      {compact ?? sections[id]}
    </a>
  );
}

export function BottomNav({ menu, open }: { menu: () => void; open: boolean }) {
  const { tab } = useWorkspace();
  const more = !dock.some(item => item.tab === tab);
  return (
    <nav className="desk-dock" aria-label="Navegação do painel">
      {dock.map(item => <TabLink key={item.tab} id={item.tab} compact={item.label} />)}
      <button type="button" onClick={menu} aria-haspopup="dialog" aria-expanded={open}
        aria-current={more ? "true" : undefined}>
        <Ellipsis size={22} aria-hidden="true" />Mais
      </button>
    </nav>
  );
}

export function SideNav({ logout, close }: { logout: () => void; close?: () => void }) {
  const { user, go, busy, leaving } = useWorkspace();
  return (
    <div className="desk-side">
      <div className="desk-brand">
        <Link href="/admin" onClick={e => { e.preventDefault(); go("inicio"); }} aria-label="RH Enactus. Visão geral"><RhWordmark withIcon /></Link>
        {close && <>
          <h2>Mais<span>.</span></h2>
          <button type="button" aria-label="Fechar menu" onClick={close}><X size={21} /></button>
        </>}
      </div>
      <nav aria-label="Gestão de RH">
        {groups.map(group => group.tabs[0] !== "contas" || user.role === "admin" ? (
          <div className="desk-group" key={group.title}>
            <p>{group.title}</p>
            {group.tabs.map(id => (
              <TabLink key={id} id={id} />
            ))}
          </div>
        ) : null)}
      </nav>
      {close && <InstallButton className="desk-install" />}
      <div className="desk-user">
        <Avatar name={user.name} />
        <div><strong>{user.name}</strong><span>{user.role === "admin" ? "Administrador" : "Equipe de RH"}</span></div>
        <button type="button" title="Sair do painel" aria-label={leaving ? "Saindo do painel…" : "Sair do painel"}
          aria-busy={leaving} onClick={logout} disabled={busy}><LogOut size={18} /></button>
      </div>
    </div>
  );
}

export function TopBar({ menu, search }: { menu: () => void; search: () => void }) {
  return (
    <header className="desk-topbar">
      <button className="rh-icon desk-open-menu" type="button" aria-label="Abrir menu" onClick={menu}><Menu size={22} /></button>
      <span className="desk-small-brand"><RhWordmark withIcon /></span>
      <button className="desk-lookup" type="button" onClick={search} aria-label="Buscar no painel" aria-keyshortcuts="Control+k Meta+k">
        <Search size={18} aria-hidden="true" /><span>Buscar no painel</span><kbd>Ctrl K</kbd>
      </button>
      <Link className="desk-portal" href="/" target="_blank" rel="noopener noreferrer" aria-label="Ver portal em nova aba">
        <span>Ver portal</span><ArrowUpRight size={18} aria-hidden="true" />
      </Link>
      <Link className="desk-portal desk-return" href="/" aria-label="Ver portal">
        Portal<ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </header>
  );
}

type Result = { tab: AdminTab; label: string; detail: string; intent?: string; terms?: string };
const shortcuts: Result[] = [
  { tab: "integrantes", label: "Novo integrante", detail: "Pessoas", intent: "new" },
  { tab: "comunicados", label: "Novo comunicado", detail: "Portal", intent: "new" },
  { tab: "cronograma", label: "Novo evento", detail: "Agenda", intent: "new" },
  { tab: "modelos", label: "Novo documento", detail: "Biblioteca", intent: "new" },
  { tab: "assinaturas", label: "Nova coleta de assinaturas", detail: "Assinaturas", intent: "new" },
  { tab: "processo", label: "Nova vaga", detail: "Processo seletivo", intent: "new-vacancy" },
  { tab: "processo", label: "Inscrições", detail: "Processo seletivo", intent: "applications", terms: "candidaturas candidatos" },
  { tab: "processo", label: "Nova área", detail: "Processo seletivo", intent: "new-area" },
  { tab: "contas", label: "Nova conta", detail: "Contas e acessos", intent: "new" },
];

export function Finder({ close }: { close: () => void }) {
  const { user, data, go } = useWorkspace();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const pages: Result[] = (Object.keys(sections) as AdminTab[])
    .map(tab => ({ tab, label: sections[tab], detail: "Ir para" }));
  const records: Result[] = [];
  if (query.trim()) {
    for (const m of data.members) records.push({ tab: "integrantes", intent: String(m.id), label: m.name, detail: "Pessoa", terms: m.departmentName + " " + m.role });
    for (const [tab, list] of [
      ["comunicados", data.comunicados], ["cronograma", data.events], ["modelos", data.repositoryDocs],
    ] as const) {
      for (const item of list) records.push({ tab, intent: String(item.id), label: item.title, detail: sections[tab] });
    }
    for (const area of data.processoAreas) records.push({ tab: "processo", label: area.title, intent: "area-" + area.id, detail: "Área" });
    for (const vacancy of data.vacancies) records.push({
      tab: "processo", label: vacancy.title, intent: "vacancy-" + vacancy.id, detail: "Vaga", terms: vacancy.area,
    });
  }
  const results = (query.trim() ? [...records, ...pages, ...shortcuts] : [...shortcuts, ...pages])
    .filter(row => row.tab !== "contas" || user.role === "admin")
    .filter(row => matches(query, row.label, row.terms ?? ""));
  function choose(row: Result) {
    close();
    go(row.tab, row.intent);
  }
  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (!results.length) return;
    if (event.key === "Enter") {
      event.preventDefault();
      choose(results[index]);
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const next = (index + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
      setIndex(next);
      document.getElementById("desk-result-" + next)?.scrollIntoView({ block: "nearest" });
    }
  }
  return (
    <Dialog className="desk-finder" title="Buscar no painel" onClose={close}>
      <div className="rh-search">
        <Search size={18} aria-hidden="true" />
        <input data-autofocus type="search" aria-label="Buscar pessoas, publicações e arquivos" placeholder="Pessoas, publicações e arquivos…"
          role="combobox" aria-controls="desk-results" aria-expanded="true" aria-autocomplete="list"
          aria-activedescendant={results[index] ? "desk-result-" + index : undefined}
          value={query} onChange={e => { setQuery(e.target.value); setIndex(0); }} onKeyDown={navigate} />
      </div>
      <div id="desk-results" role="listbox" aria-label="Resultados" className="desk-results">
        {results.map((item, i) => {
          const Icon = item.intent?.startsWith("new") ? Plus : icons[item.tab];
          return (
            <button type="button" role="option" key={item.tab + "-" + item.intent} id={"desk-result-" + i}
              aria-selected={index === i} onClick={() => choose(item)} tabIndex={-1}>
              <Icon size={18} /><span>{item.label}</span><small>{item.detail}</small>
              {index === i ? <ArrowRight size={16} /> : <ChevronRight size={16} />}
            </button>
          );
        })}
      </div>
      {!results.length && <p className="rh-muted" role="status">Nada encontrado. Tente outro nome ou título.</p>}
    </Dialog>
  );
}
