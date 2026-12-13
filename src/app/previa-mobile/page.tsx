import { notFound } from "next/navigation";
import { RhWordmark } from "@/components/rh-wordmark";
import styles from "./preview.module.css";

export const metadata = { title: "Prévia no celular", robots: { index: false } };

// Prévia local no próprio domínio para preservar navegação e sessão dentro do quadro.
export default function PhonePreview() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <main className={styles.preview}>
      <div className={styles.controls}>
        <RhWordmark withIcon />
        <h1>Prévia no celular<span>.</span></h1>
        <fieldset>
          <legend>Largura da tela</legend>
          {[320, 390, 430].map(width => (
            <label key={width}>
              <input type="radio" name="size" value={width} defaultChecked={width === 390} />
              {width} px
            </label>
          ))}
        </fieldset>
        <p>Esta prévia usa o portal local. As alterações feitas aqui ficam salvas nele.</p>
      </div>
      <iframe title="RH Enactus no celular" src="/" />
    </main>
  );
}
