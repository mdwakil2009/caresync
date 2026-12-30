import { NextResponse, type NextRequest } from "next/server";

import {
  getDashboardPath,
  normalizeSessionRole,
} from "@/config/dashboard";
import { auth } from "@/lib/auth";
const SESSION_COOKIE = "better-auth.session_token";

const DASHBOARD_ROLES = ["patient", "operator", "admin"] as const;

function isRolePath(pathname: string, role: (typeof DASHBOARD_ROLES)[number]) {
  const rolePath = getDashboardPath(role);
  return pathname === rolePath || pathname.startsWith(`${rolePath}/`);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Fast path: no session cookie at all.
  if (!request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Validate the session and read the real role from the database.
  let session: Awaited<ReturnType<typeof auth.api.getSession>> = null;
  try {
    session = await auth.api.getSession({ headers: request.headers });
  } catch {
    session = null;
  }

  if (!session?.user) {
    // Stale or revoked session token.
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // The AI Assistant only requires a valid session, not a dashboard role.
  if (pathname === "/ai-assistant" || pathname.startsWith("/ai-assistant/")) {
    return NextResponse.next();
  }

  const activeRole = normalizeSessionRole(session.user.role);

  // `/dashboard` resolves to the visitor's own dashboard immediately.
  if (pathname === "/dashboard") {
    return NextResponse.redirect(new URL(getDashboardPath(activeRole), request.url));
  }

  // Another role's dashboard, or an unknown dashboard path → own dashboard.
  const onOwnDashboard = DASHBOARD_ROLES.some(
    (role) => role === activeRole && isRolePath(pathname, role)
  );

  if (!onOwnDashboard) {
    return NextResponse.redirect(new URL(getDashboardPath(activeRole), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/ai-assistant/:path*"],
};
