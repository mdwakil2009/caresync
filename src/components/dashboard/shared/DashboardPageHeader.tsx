import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export default function DashboardPageHeader({
  title,
  description,
  actions,
  className,
  eyebrow,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
  eyebrow?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-2 flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#2c706e] uppercase">
            <span
              className="h-1 w-5 rounded-full bg-gradient-to-r from-[#193f5b] to-[#378a88]"
              aria-hidden="true"
            />
            {eyebrow}
          </p>
        )}

        <h1 className="text-[1.375rem] leading-tight font-bold tracking-[-0.025em] text-[#16303f] sm:text-[1.75rem]">
          {title}
        </h1>

        {description && (
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-[#5c7482] sm:text-sm">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}
