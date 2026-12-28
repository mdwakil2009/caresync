"use client";

import { Hand } from "lucide-react";

import { getDashboardConfig } from "@/config/dashboard";
import { getFirstName } from "@/lib/dashboard/utils";
import { useDashboardUser } from "./DashboardUserProvider";

/** Greeting block at the top of every role overview page. */
export default function DashboardWelcome({
  role,
}: {
  role: "patient" | "operator" | "admin";
}) {
  const user = useDashboardUser();
  const config = getDashboardConfig(role);

  return (
    <div className="min-w-0">
      <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#2c706e] uppercase">
        <span
          className="h-1 w-5 rounded-full bg-gradient-to-r from-[#193f5b] to-[#378a88]"
          aria-hidden="true"
        />
        {config.portalLabel}
      </p>

      <h1 className="mt-2 flex flex-wrap items-center gap-2.5 text-[1.5rem] leading-tight font-bold tracking-[-0.025em] text-[#16303f] sm:text-[1.9rem]">
        <span>
          Welcome back, {getFirstName(user?.name ?? "there")}
        </span>
        <Hand
          className="size-6 shrink-0 rotate-12 text-[#d98a14] sm:size-7"
          aria-hidden="true"
        />
      </h1>

      <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-[#5c7482] sm:text-sm">
        Here is what your {config.label.toLowerCase()} workspace looks like
        today. Sections populate automatically once data connections are added.
      </p>
    </div>
  );
}
