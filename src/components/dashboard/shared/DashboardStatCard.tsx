import type { LucideIcon } from "lucide-react";

import { cn } from "cn";
import type { DashboardStat, DashboardStatTone } from "@/types/dashboard/shared.types";

const TONES: Record<
  DashboardStatTone,
  { tile: string; icon: string }
> = {
  brand: { tile: "bg-brand/10", icon: "text-brand-dark" },
  blue: { tile: "bg-blue-50", icon: "text-blue-700" },
  amber: { tile: "bg-amber-50", icon: "text-amber-700" },
  emerald: { tile: "bg-emerald-50", icon: "text-emerald-700" },
  violet: { tile: "bg-violet-50", icon: "text-violet-700" },
  rose: { tile: "bg-rose-50", icon: "text-rose-700" },
};

export default function DashboardStatCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "brand",
}: DashboardStat & { icon: LucideIcon }) {
  const palette = TONES[tone];

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-4 transition-colors duration-150 hover:border-slate-300/80">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12.5px] font-medium text-slate-500">{title}</p>
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-lg",
            palette.tile,
            palette.icon,
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>

      <p className="mt-2.5 text-xl font-semibold tracking-tight text-slate-900 tabular-nums">
        {value}
      </p>
      <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">{description}</p>
    </div>
  );
}
