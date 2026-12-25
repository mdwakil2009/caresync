
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  getDashboardPath,
  normalizeSessionRole,
} from "@/config/dashboard";
import { auth } from "@/lib/auth";
import type { DashboardRole, DashboardUser } from "@/types/dashboard/shared.types";

/**
 * Data Access Layer for the dashboard.
 *
 * Reads the real better-auth session on the server, then:
 *  1. redirects anonymous visitors to `/login`
 *  2. redirects users to their own dashboard when the role does not match
 *
 * Because a role layout only mounts when its subtree is rendered, this runs
 * on every initial load and on every cross-dashboard navigation.
 */
export async function requireDashboardRole(
  role: DashboardRole
): Promise<DashboardUser> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const activeRole = normalizeSessionRole(session.user.role);

  if (activeRole !== role) {
    redirect(getDashboardPath(activeRole));
  }

  return {
    name: session.user.name || "there",
    email: session.user.email,
    image: session.user.image ?? null,
    role: activeRole,
  };
}
