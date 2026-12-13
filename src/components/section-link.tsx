"use client";

import type { ComponentPropsWithoutRef, MouseEvent } from "react";

export const portalLinks = [
  { id: "inicio", label: "Início" },
  { id: "time", label: "Nosso time" },
  { id: "comunicados", label: "Comunicados" },
  { id: "calendario", label: "Agenda" },
  { id: "processo-seletivo", label: "Faça parte" },
] as const;

export const phoneQuery = "(width < 760px)";

type Section = (typeof portalLinks)[number]["id"] | "conteudo";
type SectionLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & { section: Section };

export function SectionLink({ section, onClick, ...props }: SectionLinkProps) {
  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    const destination = document.getElementById(section);
    if (!destination) return;
    event.preventDefault();
    if (section !== "conteudo" && window.matchMedia(phoneQuery).matches) {
      if (window.location.href !== event.currentTarget.href) {
        window.history.pushState(null, "", event.currentTarget.href);
      } else {
        destination.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      return;
    }
    destination.focus({ preventScroll: true });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    destination.scrollIntoView({ block: "start", behavior: reduced ? "instant" : "smooth" });
  }

  // Links copiados ou abertos em outra aba também chegam à seção correta.
  const href = section === "inicio" ? "/" : `/?secao=${section}`;
  return <a {...props} href={href} onClick={navigate} />;
}

export function restorePortalSection() {
  const url = new URL(window.location.href);
  const fragment = url.hash.slice(1);
  const requested = fragment || url.searchParams.get("secao");
  const section = requested === "pastas" ? "time" : requested;
  const known = section === "conteudo" || portalLinks.some(link => link.id === section);
  if (!known && !url.href.endsWith("#")) return;

  url.hash = "";
  if (window.matchMedia(phoneQuery).matches) {
    if (fragment && known && section && section !== "conteudo") url.searchParams.set("secao", section);
    if (fragment || url.href !== window.location.href) window.history.replaceState(null, "", url);
    return;
  }
  if (!fragment && known) url.searchParams.delete("secao");
  window.history.replaceState(null, "", url);
  if (known && section) document.getElementById(section)?.scrollIntoView({ behavior: "instant" });
}
