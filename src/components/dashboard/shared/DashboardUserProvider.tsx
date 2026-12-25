"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { DashboardUser } from "@/types/dashboard/shared.types";

/**
 * The authenticated user for the current dashboard subtree.
 * Provided once by the role layout and read by the shell (header, sidebar).
 */
const DashboardUserContext = createContext<DashboardUser | null>(null);

export function DashboardUserProvider({
  user,
  children,
}: {
  user: DashboardUser;
  children: ReactNode;
}) {
  return (
    <DashboardUserContext.Provider value={user}>
      {children}
    </DashboardUserContext.Provider>
  );
}

/** Returns the shell user, or `null` outside a role layout. */
export function useDashboardUser(): DashboardUser | null {
  return useContext(DashboardUserContext);
}
