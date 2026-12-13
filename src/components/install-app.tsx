"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Download, EllipsisVertical, Share, SquarePlus, X } from "lucide-react";
import "./install-app.css";

interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const Installer = createContext<(() => void) | null>(null);

// Um único ouvinte mantém o convite do navegador disponível ao mudar de página.
export function InstallProvider({ children }: { children: ReactNode }) {
  const [installed, setInstalled] = useState(false);
  const [invitation, setInvitation] = useState<InstallEvent | null>(null);
  const [platform, setPlatform] = useState<"apple" | "android">("android");
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const display = window.matchMedia("(display-mode: standalone)");
    const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setPlatform(apple ? "apple" : "android");
    function detect() {
      setInstalled(display.matches || !!(navigator as Navigator & { standalone?: boolean }).standalone);
    }
    function capture(event: Event) {
      // Preserve o fluxo de instalação padrão do navegador no computador.
      if (!window.matchMedia("(width < 760px)").matches) return;
      event.preventDefault();
      setInvitation(event as InstallEvent);
    }
    function finish() {
      setInstalled(true);
      setInvitation(null);
      setOpen(false);
    }
    detect();
    display.addEventListener("change", detect);
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", finish);
    return () => {
      display.removeEventListener("change", detect);
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", finish);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const sheet = dialog.current!;
    sheet.showModal();
    return () => sheet.close();
  }, [open]);

  async function install() {
    if (!invitation || asking) return;
    setAsking(true);
    try {
      await invitation.prompt();
      if ((await invitation.userChoice).outcome === "accepted") setInstalled(true);
      setOpen(false);
    } catch {
      setError(true);
    } finally {
      setInvitation(null);
      setAsking(false);
    }
  }

  return (
    <Installer.Provider value={installed ? null : () => { setError(false); setOpen(true); }}>
      {children}
      {open && createPortal(
        <dialog className="install-sheet" aria-labelledby="install-title" ref={dialog}
          onCancel={() => setOpen(false)}
          onClick={event => { if (event.target === event.currentTarget) setOpen(false); }}>
          <div>
            <button type="button" aria-label="Fechar" onClick={() => setOpen(false)}><X size={21} /></button>
            <img src="/icons/icon-192.png" alt="" width="60" height="60" />
            <h2 id="install-title">RH Enactus<span>.</span></h2>
            <p>Abra o portal direto da tela inicial do celular.</p>
            {invitation ? (
              <button className="install-confirm" type="button" onClick={install} disabled={asking} aria-busy={asking}>
                <Download size={18} aria-hidden="true" /> Instalar aplicativo
              </button>
            ) : (
              <>
                {error && <p role="status">A instalação automática falhou. Use o menu do navegador.</p>}
                <div className="install-platform" role="group" aria-label="Seu celular">
                  <button type="button" aria-pressed={platform === "android"} onClick={() => setPlatform("android")}>Android</button>
                  <button type="button" aria-pressed={platform === "apple"} onClick={() => setPlatform("apple")}>iPhone</button>
                </div>
                {platform === "apple" ? (
                  <ol>
                    <li>No Safari, toque em <Share size={17} aria-hidden="true" /> <b>Compartilhar</b>.</li>
                    <li>Escolha <SquarePlus size={17} aria-hidden="true" /> <b>Adicionar à Tela de Início</b>.</li>
                    <li>Ative <b>Abrir como App da Web</b>, se disponível, e toque em <b>Adicionar</b>.</li>
                  </ol>
                ) : (
                  <ol>
                    <li>No Chrome, toque em <EllipsisVertical size={18} aria-hidden="true" /> <b>Mais</b>.</li>
                    <li>Toque em <b>Instalar e criar atalho</b> ou <b>Adicionar à tela inicial</b>.</li>
                    <li>Confirme em <b>Instalar</b> ou <b>Adicionar</b>.</li>
                  </ol>
                )}
              </>
            )}
          </div>
        </dialog>, document.body
      )}
    </Installer.Provider>
  );
}

export function InstallButton({ className = "" }: { className?: string }) {
  const show = useContext(Installer);
  if (!show) return null;
  return (
    <button type="button" className={`install-app ${className}`} aria-haspopup="dialog" onClick={show}>
      <Download size={17} aria-hidden="true" strokeWidth={2.3} /><span>Instalar</span>
    </button>
  );
}
