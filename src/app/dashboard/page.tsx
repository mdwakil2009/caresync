"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { getDashboardPath, normalizeSessionRole } from "@/config/dashboard";
import { useSession } from "@/lib/auth-client";
import { DashboardShellSkeleton } from "@/components/dashboard/shared/DashboardLoading";

/**
 * `/dashboard` resolves each visitor to their own role dashboard based on
 * the live better-auth session — never a hardcoded role.
 */
export default function DashboardIndexPage() {
  const router = useRouter();
  const { data, isPending, error } = useSession();

  useEffect(() => {
    if (isPending) return;

    if (error || !data?.user) {
      router.replace("/login");
      return;
    }

    const role = normalizeSessionRole(data.user.role);
    router.replace(getDashboardPath(role));
  }, [data, isPending, error, router]);

  // Shown briefly while the role redirect resolves.
  return <DashboardShellSkeleton />;
}
