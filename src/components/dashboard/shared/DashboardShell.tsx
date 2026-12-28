"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";

import { normalizeSessionRole } from "@/config/dashboard";
import { useSession } from "@/lib/auth-client";
import type { DashboardRole, DashboardUser } from "@/types/dashboard/shared.types";

import { DashboardUserProvider } from "./DashboardUserProvider";
import DashboardSidebar from "./DashboardSidebar";
import DashboardHeader from "./DashboardHeader";

/**
 * Desktop sidebar collapse preference, persisted in localStorage and exposed
 * as an external store so SSR/hydration stay deterministic (server = expanded).
 */
const SIDEBAR_STORAGE_KEY = "caresync:sidebar-collapsed";
const sidebarListeners = new Set<() => void>();

function subscribeSidebar(onStoreChange: () => void) {
  sidebarListeners.add(onStoreChange);
  return () => {
    sidebarListeners.delete(onStoreChange);
  };
}

function getSidebarCollapsedSnapshot() {
  return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
}

function getSidebarCollapsedServerSnapshot() {
  return false;
}

function toggleSidebarCollapsed() {
  const next = !(window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1");
  window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");

  sidebarListeners.forEach((listener) => listener());
}

/**
 * Client-side app shell: desktop sidebar + header + scrollable main.
 *
 * The role layouts already verified the session on the server; this adds a
 * second check after hydration so a role change (e.g. an account upgraded to
 * admin in another tab) never leaves the wrong dashboard on screen.
 */
export default function DashboardShell({
  role,
  user,
  children,
}: {
  role: DashboardRole;
  user: DashboardUser;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();

  const isCollapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarCollapsedSnapshot,
    getSidebarCollapsedServerSnapshot,
  );

  // Client role re-check against the live session.
  useEffect(() => {
    if (!session?.user) return;

    const activeRole = normalizeSessionRole(session.user.role);

    if (activeRole !== role) {
      router.replace(
        activeRole === "patient"
          ? "/dashboard/patient"
          : activeRole === "operator"
            ? "/dashboard/operator"
            : "/dashboard/admin"
      );
    }
  }, [session?.user, role, router]);

  // Return to the top of the scroll container whenever the route changes.
  useEffect(() => {
    document.getElementById("dashboard-scroll")?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <DashboardUserProvider user={user}>
        <div className="flex h-dvh w-full overflow-hidden bg-[#f4f7f8] text-[#16303f]">
          <DashboardSidebar role={role} collapsed={isCollapsed} />

          <div className="flex min-w-0 flex-1 flex-col">
            <DashboardHeader
              role={role}
              collapsed={isCollapsed}
              onToggleCollapse={toggleSidebarCollapsed}
            />

            <main
              id="dashboard-scroll"
              className="cs-scroll relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto bg-[#f4f7f8] bg-[radial-gradient(1100px_460px_at_100%_-12%,rgba(55,138,136,0.11),transparent_60%),radial-gradient(820px_380px_at_-8%_0%,rgba(25,63,91,0.06),transparent_55%)]"
            >
              <div className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
                {children}
              </div>
            </main>
          </div>
        </div>
      </DashboardUserProvider>
    </MotionConfig>
  );
}
