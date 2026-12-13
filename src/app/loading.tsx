import { RhWordmark } from "@/components/rh-wordmark";
import "./loading.css";

export default function Loading() {
  return (
    <main className="rh-route-load" aria-busy="true">
      <div role="status">
        <RhWordmark withIcon />
        <span className="rh-progress" aria-hidden="true" />
        <span className="sr-only">Carregando página…</span>
      </div>
    </main>
  );
}
