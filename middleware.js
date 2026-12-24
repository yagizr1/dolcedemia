import { NextResponse } from "next/server";
import { AUTH_COOKIE, AUTH_TOKEN } from "@/lib/auth";

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const authed = request.cookies.get(AUTH_COOKIE)?.value === AUTH_TOKEN;

  if (pathname.startsWith("/admin") && pathname !== "/admin/login" && !authed) {
    const login = new URL("/admin/login", request.url);
    return NextResponse.redirect(login);
  }

  if (pathname === "/admin/login" && authed) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  const protectedApi =
    pathname.startsWith("/api/content") ||
    pathname.startsWith("/api/upload") ||
    pathname.startsWith("/api/finance") ||
    pathname.startsWith("/api/logout");

  if (protectedApi && !authed) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/:path*"]
};
