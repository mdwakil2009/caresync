import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Honest empty state used wherever real data will appear later.
 * No fake numbers, no fake records — just a clear explanation.
 */
export default function DashboardEmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[#cfe0e0] bg-gradient-to-b from-[#f7fbfb] to-white px-5 py-10 text-center",
        className,
      )}
    >
      <span
        className="pointer-events-none absolute -top-10 left-1/2 size-40 -translate-x-1/2 rounded-full bg-[#378a88]/8 blur-2xl"
        aria-hidden="true"
      />

      <span className="relative flex size-14 items-center justify-center rounded-2xl bg-[#eaf3f3] text-[#2c706e] ring-1 ring-[#2c706e]/10 ring-inset">
        <Icon className="size-6" aria-hidden="true" />
      </span>

      <h3 className="relative mt-4 text-[15px] font-semibold tracking-tight text-[#16303f]">
        {title}
      </h3>
      <p className="relative mt-1.5 max-w-md text-[13px] leading-relaxed text-[#647c87]">
        {description}
      </p>

      {action && <div className="relative mt-5">{action}</div>}
    </div>
  );
}
