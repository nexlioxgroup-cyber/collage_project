import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { readSessionToken } from "@/lib/auth";

const protectedPrefixes = [
  { prefix: "/dashboard", roles: ["CUSTOMER", "ADMIN"] },
  { prefix: "/pharmacy-dashboard", roles: ["PHARMACY_OWNER", "PHARMACY_STAFF", "ADMIN"] },
  { prefix: "/admin", roles: ["ADMIN"] },
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const rule = protectedPrefixes.find((r) => pathname.startsWith(r.prefix));
  if (!rule) return NextResponse.next();
  const token = request.cookies.get("medifind_session")?.value;
  const session = token ? await readSessionToken(token) : null;
  if (!session) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  if (!rule.roles.includes(session.role)) {
    const url = request.nextUrl.clone();
    url.pathname = session.role === "ADMIN" ? "/admin" : session.role === "CUSTOMER" ? "/dashboard" : "/pharmacy-dashboard";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/pharmacy-dashboard/:path*", "/admin/:path*"],
};
