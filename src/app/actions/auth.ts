"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createSession, deleteSession, getSession } from "@/lib/session";

// ============================================================
// LOGIN
// ============================================================
export interface LoginResult {
  success: boolean;
  error?: string;
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export async function loginAction(
  username: string,
  password: string
): Promise<LoginResult> {
  // Busca o usuário por email OU username
  const user = await prisma.user.findFirst({
    where: {
      AND: [
        {
          OR: [
            { email: username.trim().toLowerCase() },
            { username: username.trim().toLowerCase() },
          ],
        },
        { active: true },
      ],
    },
  });

  if (!user) {
    return { success: false, error: "Usuário ou senha incorretos." };
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    return { success: false, error: "Usuário ou senha incorretos." };
  }

  await createSession({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  return {
    success: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  };
}

// ============================================================
// LOGOUT
// ============================================================
export async function logoutAction() {
  await deleteSession();
  return { success: true };
}

// ============================================================
// GET SESSION USER (para uso em Server Components)
// ============================================================
export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;

  // Revalida se o usuário ainda existe e está ativo
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true, active: true },
  });

  if (!user || !user.active) {
    await deleteSession();
    return null;
  }

  return user;
}
