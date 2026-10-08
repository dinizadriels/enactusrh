import { Metadata } from "next";
import { AdminClient } from "./admin-client";
import { getStaffUser } from "@/lib/staff-access";
import { redirect } from "next/navigation";
import { getDatabaseDataAction } from "@/app/actions/crud";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Painel de Gestão do RH",
  description:
    "Painel Administrativo do Setor de Recursos Humanos - Enactus UniMetrocamp Wyden. Gestão de Integrantes, Dossiês, Comunicados e POPs.",
};

export default async function AdminPage() {
  const user = await getStaffUser();
  if (!user) redirect("/");
  const dbRes = await getDatabaseDataAction().catch(() => null);
  return <AdminClient initialUser={user} initialDbData={dbRes?.data || null} />;
}

