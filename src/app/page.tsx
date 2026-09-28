import { HomeClient } from "./home-client";
import { getCurrentUser } from "@/app/actions/auth";
import { getDatabaseDataAction } from "@/app/actions/crud";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const [user, dbRes] = await Promise.all([
    getCurrentUser(),
    getDatabaseDataAction().catch(() => null),
  ]);

  return <HomeClient initialUser={user} initialDbData={dbRes?.data || null} />;
}


