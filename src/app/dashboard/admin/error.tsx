"use client";

import DashboardError from "@/components/dashboard/shared/DashboardError";

/** Keeps the admin shell mounted while a page-level failure is handled. */
export default function AdminDashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <DashboardError error={error} reset={reset} dashboardPath="/dashboard/admin" />;
}
