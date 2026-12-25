"use client";

import DashboardError from "@/components/dashboard/shared/DashboardError";

/** Keeps the operator shell mounted while a page-level failure is handled. */
export default function OperatorDashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <DashboardError error={error} reset={reset} dashboardPath="/dashboard/operator" />;
}
