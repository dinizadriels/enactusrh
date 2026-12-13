import { Metadata } from "next";
import { AdminClient } from "./admin-client";
import { getStaffUser } from "@/lib/staff-access";
import { redirect } from "next/navigation";
import { getDatabaseDataAction } from "@/app/actions/crud";
import { cache } from "react";
import { resolveTab, tabTitle, tabUrl } from "./sections";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type AdminProps = { searchParams: Promise<{ tab?: string }> };
const currentUser = cache(getStaffUser);

export async function generateMetadata({ searchParams }: AdminProps): Promise<Metadata> {
  const [user, { tab }] = await Promise.all([currentUser(), searchParams]);
  return {
    title: tabTitle(resolveTab(tab, user?.role ?? "")),
    description: "Gestão de pessoas, documentos e publicações da Enactus UniMetrocamp.",
    robots: { index: false, follow: false },
  };
}

export default async function AdminPage({ searchParams }: AdminProps) {
  const user = await currentUser();
  if (!user) redirect("/");
  const { tab } = await searchParams;
  if (tab === "pops") redirect(tabUrl("modelos"));
  const dbRes = await getDatabaseDataAction().catch(() => null);
  const today = new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
  return <AdminClient initialUser={user} initialDbData={dbRes?.data ?? null} initialTab={tab} today={today} />;
}

