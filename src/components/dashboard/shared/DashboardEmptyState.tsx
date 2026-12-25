import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "cn";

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
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200/80 bg-slate-50/60 px-5 py-9 text-center",
        className,
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-white ring-1 ring-slate-200">
        <Icon className="size-[18px] text-slate-400" aria-hidden="true" />
      </span>

      <h3 className="mt-3 text-[13px] font-semibold text-slate-800">{title}</h3>
      <p className="mt-1 max-w-md text-[13px] leading-relaxed text-slate-500">
        {description}
      </p>

      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
