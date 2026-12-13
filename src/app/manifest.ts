import type { MetadataRoute } from "next";
import { HOME_TITLE } from "@/lib/page-title";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: HOME_TITLE,
    short_name: "RH Enactus",
    lang: "pt-BR",
    description: "Comunicados, agenda e vagas do time Enactus da UniMetrocamp, em Campinas.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#30154b",
    theme_color: "#fcfaf4",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Agenda", url: "/?secao=calendario" },
      { name: "Comunicados", url: "/?secao=comunicados" },
      { name: "Entrar", url: "/auth" },
    ],
  };
}
