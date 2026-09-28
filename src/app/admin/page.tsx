import { Metadata } from "next";
import { AdminClient } from "./admin-client";
import { getCurrentUser } from "@/app/actions/auth";
import { getDatabaseDataAction } from "@/app/actions/crud";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Painel de Gestão do RH",
  description:
    "Painel Administrativo do Setor de Recursos Humanos - Enactus UniMetrocamp Wyden. Gestão de Integrantes, Dossiês, Comunicados e POPs.",
};

export default async function AdminPage() {
  const [user, dbRes] = await Promise.all([
    getCurrentUser(),
    getDatabaseDataAction().catch(() => null),
  ]);
  return <AdminClient initialUser={user} initialDbData={dbRes?.data || null} />;
}

