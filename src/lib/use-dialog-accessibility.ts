"use client";

import { useLayoutEffect, type RefObject } from "react";

// O diálogo nativo gerencia foco, conteúdo inerte e a ação Voltar do Android.
export function useDialogAccessibility(ref: RefObject<HTMLDialogElement | null>, keyboard = false) {
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const stop = keyboard ? watchDialogViewport(dialog) : undefined;
    return () => {
      stop?.();
      dialog.close();
    };
  }, [ref, keyboard]);
}

export function watchDialogViewport(dialog: HTMLDialogElement) {
  const phone = window.matchMedia("(width < 760px)");
  // O teclado virtual pode reduzir só o viewport visual. Mantenha a barra
  // de ações e o campo em edição dentro dele sem interferir no zoom.
  const viewport = window.visualViewport;
  let frame = 0;
  function fit() {
    if (!viewport) return;
    const typing = phone.matches && viewport.scale === 1 && window.innerHeight - viewport.height > 96;
    const wasTyping = dialog.hasAttribute("data-typing");
    if (!typing && !wasTyping) return;
    dialog.toggleAttribute("data-typing", typing);
    dialog.style.setProperty("--visible-height", typing ? viewport.height + "px" : "");
    dialog.style.setProperty("--visible-top", typing ? viewport.offsetTop + "px" : "");
    if (typing && !wasTyping && dialog.contains(document.activeElement)) {
      document.activeElement?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }
  function resize() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(fit);
  }
  fit();
  viewport?.addEventListener("resize", resize);
  viewport?.addEventListener("scroll", resize);
  return () => {
    cancelAnimationFrame(frame);
    viewport?.removeEventListener("resize", resize);
    viewport?.removeEventListener("scroll", resize);
  };
}
