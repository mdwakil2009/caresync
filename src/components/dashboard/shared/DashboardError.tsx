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
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#e2ecec] bg-white px-6 py-9 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_24px_50px_-28px_rgba(25,63,91,0.4)]">
        <span
          className="pointer-events-none absolute -top-16 left-1/2 size-44 -translate-x-1/2 rounded-full bg-red-100/60 blur-3xl"
          aria-hidden="true"
        />

        <span className="relative mx-auto flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-200/70 ring-inset">
          <TriangleAlert className="size-6" aria-hidden="true" />
        </span>

        <h2 className="relative mt-5 text-lg font-semibold tracking-tight text-[#16303f]">
          Something went wrong
        </h2>
        <p className="relative mt-2 text-sm leading-relaxed text-[#5c7482]">
          This section could not be loaded right now. Try again, or head back
          to your dashboard overview.
        </p>

        {error.digest && (
          <p className="relative mt-3 text-xs text-[#8aa0aa]">
            Reference: {error.digest}
          </p>
        )}

        <div className="relative mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Button onClick={reset}>
            <RefreshCw className="size-4" />
            Try again
          </Button>
          <Button variant="outline" render={<Link href={dashboardPath} />}>
            Back to overview
          </Button>
        </div>
      </div>
    </div>
  );
}
