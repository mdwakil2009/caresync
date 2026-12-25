"use client";

import DashboardError from "@/components/dashboard/shared/DashboardError";

/** Route-level error boundary for anything under `/dashboard`. */
export default function DashboardErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-dvh bg-slate-50">
      <DashboardError error={error} reset={reset} dashboardPath="/dashboard" />
    </div>
  );
}
