import { HomeClient } from "./home-client";
import { getStaffUser } from "@/lib/staff-access";
import { getPublicPortalData } from "@/lib/public-portal";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const [user, dbRes] = await Promise.all([
    getStaffUser(),
    getPublicPortalData().catch(() => null),
  ]);

  return <HomeClient authenticated={!!user} initialDbData={dbRes} />;
}


