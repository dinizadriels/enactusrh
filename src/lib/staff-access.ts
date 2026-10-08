import "server-only";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function getStaffUser() {
  const session = await getSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true, active: true },
  });
  return user?.active && (user.role === "admin" || user.role === "rh") ? user : null;
}

export async function requireStaffAccess() {
  if (!await getStaffUser()) throw new Error("Acesso restrito à equipe de RH autenticada.");
}
