import { HomeClient } from "./home-client";
import { getPublicPortalData } from "@/lib/public-portal";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const dbRes = await getPublicPortalData().catch(() => null);

  const today = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo" }).format(new Date());
  return <HomeClient initialDbData={dbRes} today={today} />;
}


