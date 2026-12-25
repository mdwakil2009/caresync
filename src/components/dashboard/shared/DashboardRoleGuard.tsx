import { Suspense, type ReactNode } from "react";

import { requireDashboardRole } from "@/lib/dashboard/session";
import type { DashboardRole } from "@/types/dashboard/shared.types";

import DashboardShell from "./DashboardShell";
import { DashboardShellSkeleton } from "./DashboardLoading";


export default function DashboardRoleGuard({
  role,
  children,
}: {
  role: DashboardRole;
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardShellSkeleton />}>
      <RoleShell role={role}>{children}</RoleShell>
    </Suspense>
  );
}

async function RoleShell({
  role,
  children,
}: {
  role: DashboardRole;
  children: ReactNode;
}) {
  const user = await requireDashboardRole(role);

  return (
    <DashboardShell role={role} user={user}>
      {children}
    </DashboardShell>
  );
}
