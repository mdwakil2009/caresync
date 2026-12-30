
import { NextResponse, type NextRequest } from "next/server";

import {
  getDashboardPath,
  normalizeSessionRole,
} from "@/config/dashboard";

import { auth } from "@/lib/auth";

const DASHBOARD_ROLES = ["patient", "operator", "admin"] as const;

function isRolePath(
  pathname: string,
  role: (typeof DASHBOARD_ROLES)[number]
) {
  const rolePath = getDashboardPath(role);

  return pathname === rolePath || pathname.startsWith(`${rolePath}/`);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  let session: Awaited<ReturnType<typeof auth.api.getSession>> = null;

  try {
    session = await auth.api.getSession({
      headers: request.headers,
    });
  } catch (error) {
    console.error("Dashboard session verification failed:", error);
    session = null;
  }

  if (!session?.user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // AI Assistant only requires a valid session.
  if (
    pathname === "/ai-assistant" ||
    pathname.startsWith("/ai-assistant/")
  ) {
    return NextResponse.next();
  }

  const activeRole = normalizeSessionRole(session.user.role);

  // Redirect /dashboard to the user's own dashboard.
  if (pathname === "/dashboard") {
    return NextResponse.redirect(
      new URL(getDashboardPath(activeRole), request.url)
    );
  }

  // Allow access only to the user's own dashboard.
  const onOwnDashboard = DASHBOARD_ROLES.some(
    (role) => role === activeRole && isRolePath(pathname, role)
  );

  if (!onOwnDashboard) {
    return NextResponse.redirect(
      new URL(getDashboardPath(activeRole), request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/ai-assistant/:path*"],
};
