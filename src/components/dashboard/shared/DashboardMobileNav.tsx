"use client";

import Link from "next/link";
import { Activity, House } from "lucide-react";

import { cn } from "cn";
import { getDashboardConfig } from "@/config/dashboard";
import type { DashboardRole } from "@/types/dashboard/shared.types";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

import { SidebarNav } from "./DashboardSidebar";
import DashboardUserMenu from "./DashboardUserMenu";

/** shadcn Sheet-based navigation for phones and small tablets. */
export default function DashboardMobileNav({
  role,
  open,
  onOpenChange,
}: {
  role: DashboardRole;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const config = getDashboardConfig(role);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-72 max-w-[85vw] gap-0 p-0">
        <SheetHeader className="border-b border-slate-200/80 px-4 pb-3.5">
          <SheetTitle className="flex items-center gap-2.5 text-slate-900">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand text-white">
              <Activity className="size-4.5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold tracking-tight">
                CareSync
              </span>
              <span className="block truncate text-[11px] font-normal text-slate-500">
                {config.portalLabel}
              </span>
            </span>
          </SheetTitle>
          <SheetDescription className="sr-only">
            {config.label} dashboard navigation
          </SheetDescription>

          <div className="mt-3">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
                config.badgeClassName
              )}
            >
              <config.roleIcon className="size-3.5" aria-hidden="true" />
              {config.label} Dashboard
            </span>
          </div>
        </SheetHeader>

        <nav
          aria-label="Dashboard navigation"
          className="min-h-0 flex-1 overflow-y-auto px-3 py-4"
        >
          <SidebarNav
            role={role}
            onNavigate={() => onOpenChange(false)}
          />
        </nav>

        <div className="space-y-2 border-t border-slate-200 p-3">
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2 py-1.5">
            <DashboardUserMenu role={role} align="start" />
            <Button
              variant="ghost"
              size="sm"
              render={<Link href="/" />}
              className="text-slate-500 hover:text-brand-dark"
            >
              <House className="size-4" />
              Home
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
