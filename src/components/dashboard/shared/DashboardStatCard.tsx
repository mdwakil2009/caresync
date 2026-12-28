import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type {
  DashboardStat,
  DashboardStatTone,
} from "@/types/dashboard/shared.types";

const TONES: Record<
  DashboardStatTone,
  { tile: string; glow: string; bar: string }
> = {
  brand: {
    tile: "bg-[#eaf3f3] text-[#2c706e] ring-[#2c706e]/10",
    glow: "bg-[#378a88]/12",
    bar: "from-[#193f5b] to-[#378a88]",
  },
  blue: {
    tile: "bg-sky-50 text-sky-700 ring-sky-600/10",
    glow: "bg-sky-400/12",
    bar: "from-sky-600 to-sky-400",
  },
  amber: {
    tile: "bg-amber-50 text-amber-700 ring-amber-600/10",
    glow: "bg-amber-400/14",
    bar: "from-amber-500 to-amber-300",
  },
  emerald: {
    tile: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
    glow: "bg-emerald-400/12",
    bar: "from-emerald-600 to-emerald-400",
  },
  violet: {
    tile: "bg-violet-50 text-violet-700 ring-violet-600/10",
    glow: "bg-violet-400/12",
    bar: "from-violet-600 to-violet-400",
  },
  rose: {
    tile: "bg-rose-50 text-rose-700 ring-rose-600/10",
    glow: "bg-rose-400/12",
    bar: "from-rose-500 to-rose-300",
  },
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
    <div className="group relative overflow-hidden rounded-2xl border border-[#e2ecec] bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#b9d8d6] hover:shadow-[0_2px_4px_rgba(22,48,63,0.04),0_24px_44px_-24px_rgba(25,63,91,0.38)]">
      <div
        className={cn(
          "pointer-events-none absolute -top-12 -right-10 size-32 rounded-full blur-2xl transition-opacity duration-300 group-hover:opacity-100",
          palette.glow,
          "opacity-70",
        )}
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between gap-3">
        <p className="text-[12.5px] font-medium text-[#5c7482]">{title}</p>
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-105",
            palette.tile,
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>

      <p className="relative mt-3 text-[1.75rem] leading-none font-bold tracking-tight text-[#16303f] tabular-nums">
        {value}
      </p>

      <p className="relative mt-2 text-xs leading-relaxed text-[#6b838e]">
        {description}
      </p>

      <span
        className={cn(
          "absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r opacity-80",
          palette.bar,
        )}
        aria-hidden="true"
      />
    </div>
  );
}
