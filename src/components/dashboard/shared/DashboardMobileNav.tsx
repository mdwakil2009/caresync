"use client";

import Link from "next/link";
import { HeartPulse, House, LogOut } from "lucide-react";

import { cn } from "@/lib/utils";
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
import { useLogout } from "@/hooks/dashboard/useLogout";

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
  const { logout, isLoggingOut } = useLogout();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-[300px] max-w-[86vw] gap-0 border-r border-[#e6eeee] bg-white p-0"
      >
        <SheetHeader className="border-b border-[#eef4f4] px-4 pt-5 pb-4">
          <SheetTitle className="flex items-center gap-2.5 text-[#16303f]">
            <span className="relative flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#193F5B] via-[#2C706E] to-[#378A88] text-white shadow-[0_12px_24px_-12px_rgba(25,63,91,0.7)]">
              <HeartPulse className="size-5" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[17px] font-extrabold tracking-[-0.03em]">
                Care<span className="text-[#2c706e]">Sync</span>
              </span>
              <span className="mt-0.5 block truncate text-[10px] font-bold tracking-[0.13em] text-[#8aa0aa] uppercase">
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
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset",
                config.badgeClassName,
              )}
            >
              <config.roleIcon className="size-3.5" aria-hidden="true" />
              {config.label} Dashboard
            </span>
          </div>
        </SheetHeader>

        <nav
          aria-label="Dashboard navigation"
          className="cs-scroll min-h-0 flex-1 overflow-y-auto px-3 py-4"
        >
          <SidebarNav role={role} onNavigate={() => onOpenChange(false)} />
        </nav>

        <div className="space-y-2 border-t border-[#eef4f4] bg-[#f8fbfb] p-3">
          <div className="flex items-center justify-between rounded-xl border border-[#e2ecec] bg-white px-2 py-1.5">
            <DashboardUserMenu role={role} align="start" showName={false} />
            <Button
              variant="ghost"
              size="sm"
              render={<Link href="/" />}
              onClick={() => onOpenChange(false)}
              className="h-9 rounded-xl px-3 text-[12.5px] font-medium text-[#4e6773] hover:bg-[#eaf3f3] hover:text-[#193f5b]"
            >
              <House className="size-4" />
              Home
            </Button>
          </div>

          <Button
            variant="ghost"
            onClick={() => logout()}
            disabled={isLoggingOut}
            className="h-11 w-full justify-start gap-2.5 rounded-xl px-3 text-[13px] font-medium text-red-600 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="size-4" />
            {isLoggingOut ? "Logging out..." : "Logout"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
