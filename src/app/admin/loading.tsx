import { RhWordmark } from "@/components/rh-wordmark";
import "../loading.css";

export default function AdminLoading() {
  return (
    <div className="rh-desk-load" role="status">
      <span className="sr-only">Carregando painel…</span>
      <div className="rh-desk-load-nav" aria-hidden="true">
        <RhWordmark withIcon />
        <div>{Array.from({ length: 7 }, (_, i) => <span key={i} />)}</div>
      </div>
      <div className="rh-desk-load-main" aria-hidden="true">
        <div className="rh-progress" />
        <span className="rh-skeleton" />
        <span className="rh-skeleton" />
        <span className="rh-skeleton" />
        <div>{Array.from({ length: 4 }, (_, i) => <span className="rh-skeleton" key={i} />)}</div>
      </div>
    </div>
  );
}
