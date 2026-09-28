"use server";

import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";

const accountSelect = { id: true, name: true, email: true, role: true, active: true } as const;
export type Account = { id: string; name: string; email: string; role: string; active: boolean };
type Result<T> = { success: true; data: T } | { success: false; error: string };

async function isAdministrator() {
  const session = await getSession();
  if (!session) return false;
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { active: true, role: true },
  });
  return user?.active === true && user.role === "admin";
}

export async function listAccountsAction(): Promise<Result<Account[]>> {
  try {
    if (!await isAdministrator()) return { success: false, error: "Somente administradores podem consultar contas." };
    return { success: true, data: await prisma.user.findMany({ select: accountSelect, orderBy: { name: "asc" } }) };
  } catch {
    return { success: false, error: "Não foi possível carregar as contas. Tente novamente." };
  }
}

export async function createAccountAction(form: FormData): Promise<Result<Account>> {
  try {
    if (!await isAdministrator()) return { success: false, error: "Somente administradores podem criar contas." };
    const rawName = form.get("name");
    const rawEmail = form.get("email");
    const password = form.get("password");
    const role = form.get("role");
    const name = typeof rawName === "string" ? rawName.trim() : "";
    const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
    if (name.length < 2 || name.length > 100) return { success: false, error: "Informe um nome entre 2 e 100 caracteres." };
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { success: false, error: "Informe um e-mail válido." };
    if (typeof password !== "string" || password.trim().length < 8) return { success: false, error: "Use uma senha de pelo menos 8 caracteres." };
    if (new TextEncoder().encode(password).length > 72) return { success: false, error: "A senha está muito longa. Escolha uma senha mais curta." };
    if (role !== "admin") return { success: false, error: "Escolha um perfil de acesso válido." };
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: { equals: email, mode: "insensitive" } }, { username: { equals: email, mode: "insensitive" } }] },
      select: { id: true },
    });
    if (existing) return { success: false, error: "Este e-mail já está em uso. Informe outro e-mail." };
    const hash = await bcrypt.hash(password, 12);
    const account = await prisma.user.create({
      data: { name, email, username: email, password: hash, role, active: true },
      select: accountSelect,
    });
    return { success: true, data: account };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { success: false, error: "Este e-mail já está em uso. Informe outro e-mail." };
    }
    return { success: false, error: "Não foi possível criar a conta. Tente novamente." };
  }
}
