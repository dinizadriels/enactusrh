import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "@/lib/session";

// Rotas que requerem autenticação
const PROTECTED_ROUTES = ["/admin"];

// Rotas que redirecionam se já autenticado
const AUTH_ROUTES = ["/login"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route)
  );
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  const sessionCookie = request.cookies.get("rh_session")?.value;
  const session = await decrypt(sessionCookie);
  const isAuthenticated = !!session;

  // Proteger rotas privadas — redireciona para login se não autenticado
  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirecionar usuário logado que tenta acessar /login
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  // Renovar sessão a cada request (sliding session)
  if (isAuthenticated && session.expiresAt) {
    const response = NextResponse.next();
    // Renova somente se expira em menos de 3 dias
    const expiresAt = new Date(session.expiresAt);
    const threeDays = 3 * 24 * 60 * 60 * 1000;
    if (expiresAt.getTime() - Date.now() < threeDays) {
      // Apenas deixa passar — updateSession() pode ser chamado no layout
    }
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Ignora rotas internas do Next.js e arquivos estáticos
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
