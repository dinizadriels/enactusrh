// O portal já está visível no HTML. A observação só acrescenta a entrada de cada seção.
export function observePortalSections(portal: HTMLElement) {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.setAttribute("data-arrived", "");
      observer.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px 12px" });
  portal.querySelectorAll("main > section:not(.campus-cover), .campus-footer").forEach(section => observer.observe(section));
  return () => observer.disconnect();
}

// Preserva o foco no diálogo até o final da saída, inclusive ao fechar com Esc.
export function closePortalDialog(surface: HTMLElement | null, close: () => void) {
  if (!surface || !surface.getAnimations || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    close();
    return;
  }
  if (surface.hasAttribute("data-leaving")) return;
  surface.setAttribute("data-leaving", "");
  const animations = surface.getAnimations();
  if (!animations.length) {
    close();
    return;
  }
  void Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
    if (surface.isConnected) close();
  });
}
