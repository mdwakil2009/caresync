"use client";

import Link from "next/link";
import { useEffect } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Rendered by each dashboard `error.tsx`. Keeps the shell chrome out of the
 * way and offers a retry plus a way back to the role overview.
 */
export default function DashboardError({
  error,
  reset,
  dashboardPath,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  dashboardPath: string;
}) {
  useEffect(() => {
    console.error("[dashboard]", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-red-50 ring-1 ring-red-100">
        <TriangleAlert className="size-5 text-red-600" aria-hidden="true" />
      </span>

      <h2 className="mt-4 text-lg font-semibold text-slate-900">
        Something went wrong
      </h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">
        This section could not be loaded right now. Try again, or head back to
        your dashboard overview.
      </p>

      {error.digest && (
        <p className="mt-3 text-xs text-slate-400">Reference: {error.digest}</p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <Button onClick={reset}>
          <RefreshCw className="size-4" />
          Try again
        </Button>
        <Button variant="outline" render={<Link href={dashboardPath} />}>
          Back to overview
        </Button>
      </div>
    </div>
  );
}
