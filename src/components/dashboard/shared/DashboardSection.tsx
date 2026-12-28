import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type IconTone = "brand" | "blue" | "amber" | "emerald" | "violet" | "rose";

const ICON_TONES: Record<IconTone, string> = {
  brand: "bg-[#eaf3f3] text-[#2c706e] ring-[#2c706e]/10",
  blue: "bg-sky-50 text-sky-700 ring-sky-600/10",
  amber: "bg-amber-50 text-amber-700 ring-amber-600/10",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
  violet: "bg-violet-50 text-violet-700 ring-violet-600/10",
  rose: "bg-rose-50 text-rose-700 ring-rose-600/10",
};

export default function DashboardSection({
  title,
  description,
  icon: Icon,
  iconTone = "brand",
  action,
  children,
  className,
  contentClassName,
  titleId,
}: {
  title?: string;
  description?: string;
  icon?: LucideIcon;
  iconTone?: IconTone;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  titleId?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-[#e2ecec] bg-white shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)]",
        className,
      )}
    >
      {(title || action) && (
        <div className="flex flex-col gap-3 border-b border-[#eef4f4] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-3.5">
            {Icon && (
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset",
                  ICON_TONES[iconTone],
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
            )}

            <div className="min-w-0">
              {title && (
                <h2
                  id={titleId}
                  className="truncate text-[15px] font-semibold tracking-tight text-[#16303f]"
                >
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-0.5 text-xs leading-relaxed text-[#6b838e]">
                  {description}
                </p>
              )}
            </div>
          </div>

          {action && (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {action}
            </div>
          )}
        </div>
      )}

      <div className={cn("px-5 py-5 sm:px-6", contentClassName)}>{children}</div>
    </section>
  );
}
