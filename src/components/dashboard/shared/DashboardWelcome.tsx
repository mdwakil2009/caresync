"use client";

import { getDashboardConfig } from "@/config/dashboard";
import { getFirstName } from "@/lib/dashboard/utils";
import { useDashboardUser } from "./DashboardUserProvider";

/** Greeting block at the top of every role overview page. */
export default function DashboardWelcome({ role }: { role: "patient" | "operator" | "admin" }) {
  const user = useDashboardUser();
  const config = getDashboardConfig(role);

  return (
    <div>
      <p className="text-xs font-semibold text-brand-dark">{config.portalLabel}</p>
      <h1 className="mt-1 text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
        Welcome back, {getFirstName(user?.name ?? "there")} 👋
      </h1>
      <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-slate-500">
        Here is what your {config.label.toLowerCase()} workspace looks like today.
        Sections populate automatically once data connections are added.
      </p>
    </div>
  );
}
