import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "emprendeu_session";
const PUBLIC_PATHS = ["/login", "/register", "/apply", "/forgot-password", "/reset-password"];
/** Rutas públicas exactas: `/` es la landing; el resto son sus metadatos (buscadores y enlaces compartidos). */
const PUBLIC_EXACT = ["/", "/mascota", "/opengraph-image", "/icon.png", "/robots.txt", "/sitemap.xml"];

/**
 * Primera barrera: sin cookie de sesión no se entra a rutas privadas.
 * La validez del token la comprueba `requireSession()` en el layout de `(app)`.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic =
    PUBLIC_EXACT.includes(pathname) ||
    PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (!isPublic && !request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  // El layout privado no conoce la ruta: se la pasamos para poder exigir el cambio de clave.
  const headers = new Headers(request.headers);
  headers.set("x-pathname", pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand/).*)"],
};
