import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type DashboardStatusTone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "brand"
  | "navy"
  | "violet"
  | "emerald"
  | "amber"
  | "rose";

const TONES: Record<DashboardStatusTone, { badge: string; dot: string }> = {
  success: {
    badge: "border-emerald-200/70 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  emerald: {
    badge: "border-emerald-200/70 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  warning: {
    badge: "border-amber-200/70 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  amber: {
    badge: "border-amber-200/70 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  danger: {
    badge: "border-red-200/70 bg-red-50 text-red-600",
    dot: "bg-red-500",
  },
  rose: {
    badge: "border-red-200/70 bg-red-50 text-red-600",
    dot: "bg-red-500",
  },
  info: {
    badge: "border-sky-200/70 bg-sky-50 text-sky-700",
    dot: "bg-sky-500",
  },
  neutral: {
    badge: "border-line bg-surface text-ink-soft",
    dot: "bg-slate-400",
  },
  brand: {
    badge: "border-brand/15 bg-brand-soft text-ink",
    dot: "bg-brand",
  },
  navy: {
    badge: "border-transparent bg-ink text-white",
    dot: "bg-emerald-300",
  },
  violet: {
    badge: "border-violet-200/70 bg-violet-50 text-violet-700",
    dot: "bg-violet-500",
  },
};

export default function DashboardStatusBadge({
  tone = "neutral",
  dot = false,
  icon: Icon,
  children,
  className,
}: {
  tone?: DashboardStatusTone;
  dot?: boolean;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  const palette = TONES[tone];

  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none whitespace-nowrap",
        palette.badge,
        className,
      )}
    >
      {dot && (
        <span
          className={cn("size-1.5 shrink-0 rounded-full", palette.dot)}
          aria-hidden="true"
        />
      )}
      {Icon && <Icon className="size-3.5 shrink-0" aria-hidden="true" />}
      {children}
    </span>
  );
}
