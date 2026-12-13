import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, CircleAlert, Search as Magnifier, SlidersHorizontal, X, type LucideIcon } from "lucide-react";
import { watchDialogViewport } from "@/lib/use-dialog-accessibility";
import type { AuthUser } from "@/lib/types";
import type { getDatabaseDataAction } from "@/app/actions/crud";

import type { AdminTab } from "./sections";
export { sections, tabUrl, resolveTab, tabTitle, type AdminTab } from "./sections";
export type DeskData = NonNullable<Awaited<ReturnType<typeof getDatabaseDataAction>>["data"]>;
export type Notification = { id: number; text: string; type: "success" | "error" };
type DeskState = {
  data: DeskData;
  user: AuthUser;
  today: string;
  tab: AdminTab;
  go: (tab: AdminTab, intent?: string) => void;
  intent: string;
  clearIntent: () => void;
  save: <T extends { success: boolean }>(action: () => Promise<T>, message: string) => Promise<T | null>;
  busy: boolean;
  leaving: boolean;
  notify: (text: string, type?: Notification["type"]) => void;
  notification: Notification | null;
  dismissNotice: () => void;
};

export const Workspace = createContext<DeskState | null>(null);
export function useWorkspace() {
  const state = useContext(Workspace);
  if (!state) throw new Error("Área de trabalho indisponível.");
  return state;
}

function normalized(value: string) {
  return value.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function matches(query: string, ...texts: string[]) {
  const fullText = normalized(texts.join(" "));
  return normalized(query).split(/\s+/).every(word => fullText.includes(word));
}

export function PageHeading({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="rh-heading">
      <div><h1>{title}<span aria-hidden="true">.</span></h1>{description && <p>{description}</p>}</div>
      {actions && <div className="rh-heading-actions">{actions}</div>}
    </header>
  );
}

export function Avatar({ name }: { name: string }) {
  const parts = name.trim().split(/\s+/);
  const initials = (parts[0].slice(0, 1) + (parts.length > 1 ? parts.at(-1)!.slice(0, 1) : "")).toUpperCase();
  return <span className="rh-avatar" aria-hidden="true">{initials || "?"}</span>;
}

export function Search({ value, onChange, placeholder, filters }: {
  value: string; onChange: (text: string) => void; placeholder: string; filters?: number;
}) {
  // Atalhos podem abrir a lista já filtrada (por exemplo, só inscrições pendentes).
  const [expanded, setExpanded] = useState<boolean>();
  const open = expanded ?? Boolean(filters);
  return (
    <>
      <div className="rh-search">
        <Magnifier size={18} aria-hidden="true" />
        <input type="search" aria-label={placeholder} placeholder={placeholder} value={value} onChange={event => onChange(event.target.value)} />
      </div>
      {filters !== undefined && <button type="button" className="rh-filter-toggle"
        aria-label={filters ? `Filtros (${filters})` : "Filtros"} aria-expanded={open} onClick={() => setExpanded(!open)}>
        <SlidersHorizontal size={19} aria-hidden="true" />
        {filters > 0 && <span>{filters}</span>}
      </button>}
    </>
  );
}

export function EmptyState({ icon: Icon, title, description, action }: {
  icon: LucideIcon; title: string; description?: ReactNode; action?: ReactNode;
}) {
  return (
    <div className="rh-empty">
      <span><Icon size={26} aria-hidden="true" /></span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

export function Notice({ inline = false }: { inline?: boolean }) {
  const { notification, dismissNotice } = useWorkspace();
  if (!notification) return null;
  const error = notification.type === "error";
  return (
    <div key={notification.id} className={`${inline ? "rh-dialog-message" : "rh-toast"} ${notification.type}`}>
      {error ? <CircleAlert size={19} aria-hidden="true" /> : <CheckCircle2 size={19} aria-hidden="true" />}
      <span role={error ? "alert" : "status"}>{notification.text}</span>
      <button type="button" onClick={dismissNotice} aria-label="Dispensar aviso"><X size={16} /></button>
    </div>
  );
}

// Só o fechamento manual aguarda a saída. Salvar e navegar continuam imediatos.
export function dismissLayer(dialog: HTMLDialogElement | null, close: () => void) {
  if (!dialog?.open || dialog.hasAttribute("data-closing")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !dialog.getAnimations) {
    close();
    return;
  }
  dialog.setAttribute("data-closing", "");
  const exit = dialog.getAnimations().find(animation =>
    "animationName" in animation && String(animation.animationName).startsWith("rh-exit-"));
  const finish = () => {
    if (!dialog.isConnected || !dialog.open) return;
    dialog.removeAttribute("data-closing");
    close();
  };
  if (exit) void exit.finished.then(finish, finish);
  else finish();
}

const DismissContext = createContext<(() => void) | null>(null);

export function DialogCancel({ className = "rh-btn ghost", children = "Cancelar" }: { className?: string; children?: ReactNode }) {
  const { busy } = useWorkspace();
  const dismiss = useContext(DismissContext);
  return <button type="button" className={className} disabled={busy} onClick={dismiss ?? undefined}>{children}</button>;
}

type DialogProps = {
  title: ReactNode;
  className?: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
  immediateClose?: boolean;
  onClose: () => void;
};

export function Dialog({ title, className = "", description, children, footer, wide, onClose, immediateClose }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const { busy, notification } = useWorkspace();
  const previousNotice = useRef(notification?.id);
  function dismiss() {
    if (busy) return;
    if (immediateClose) onClose();
    else dismissLayer(ref.current, onClose);
  }

  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    // No celular, abra o teclado junto com a busca, mas só ao tocar nos outros campos.
    const phone = window.matchMedia("(max-width: 759px)");
    const first = dialog.querySelector<HTMLElement>("[data-autofocus]");
    if (!phone.matches || first?.matches('input[type="search"], input[readonly]')) first?.focus();

    const stop = watchDialogViewport(dialog);
    return () => {
      stop();
      dialog.close();
      // Um atalho pode ter levado a outra seção e desmontado o botão de origem.
      if (document.activeElement === document.body) requestAnimationFrame(() => {
        if (document.activeElement === document.body && !document.querySelector("dialog[open]")) {
          document.querySelector<HTMLElement>(".desk-main")?.focus({ preventScroll: true });
        }
      });
    };
  }, []);

  return (
    <dialog
      className={`rh-dialog${wide ? " wide" : ""} ${className}`}
      aria-labelledby={id}
      aria-describedby={description ? id + "-description" : undefined}
      ref={ref}
      onCancel={event => { event.preventDefault(); event.stopPropagation(); dismiss(); }}
      onSubmitCapture={event => {
        if (event.currentTarget.hasAttribute("data-closing")) { event.preventDefault(); event.stopPropagation(); }
      }}
    >
      <header className="rh-dialog-head">
        <div>
          <h2 id={id}>{title}</h2>
          {description && <p id={id + "-description"}>{description}</p>}
        </div>
        <button className="rh-icon" type="button" aria-label="Fechar" onClick={dismiss} disabled={busy}><X size={20} /></button>
      </header>
      {notification && previousNotice.current !== notification.id && <Notice inline />}
      <div className="rh-dialog-body">{children}</div>
      {footer && <footer className="rh-dialog-foot"><DismissContext value={dismiss}>{footer}</DismissContext></footer>}
    </dialog>
  );
}

export function Confirm({ title, description, onClose, onConfirm, confirmLabel = "Excluir" }: {
  title: string; description: ReactNode; onClose: () => void; onConfirm: () => void; confirmLabel?: string;
}) {
  const { busy } = useWorkspace();
  return (
    <Dialog title={title} onClose={onClose} footer={
      <>
        <DialogCancel className="rh-btn secondary" />
        <button type="button" className="rh-btn danger" disabled={busy} aria-busy={busy} onClick={onConfirm}>{busy ? "Aguarde…" : confirmLabel}</button>
      </>
    }>
      <div className="rh-confirm"><AlertTriangle size={23} aria-hidden="true" /><p>{description}</p></div>
    </Dialog>
  );
}
