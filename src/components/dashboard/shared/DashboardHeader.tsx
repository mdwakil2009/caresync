"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, PanelLeft, PanelRight } from "lucide-react";

import { getPageTitle } from "@/config/dashboard";
import type { DashboardRole } from "@/types/dashboard/shared.types";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import DashboardBreadcrumb from "./DashboardBreadcrumb";
import DashboardUserMenu from "./DashboardUserMenu";
import DashboardMobileNav from "./DashboardMobileNav";

/**
 * Sticky translucent header — sidebar toggles, breadcrumb with the current
 * page title underneath, and the account menu on the right.
 */
export default function DashboardHeader({
  role,
  collapsed,
  onToggleCollapse,
}: {
  role: DashboardRole;
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const pageTitle = getPageTitle(pathname, role);

  return (
    <header className="sticky top-0 z-40 flex h-[68px] w-full shrink-0 items-center gap-2.5 border-b border-[#e6eeee] bg-white/85 px-3 backdrop-blur-xl sm:gap-3 sm:px-5 lg:px-6">
      {/* Mobile navigation */}
      <Button
        variant="ghost"
        size="icon"
        className="size-10 shrink-0 rounded-xl border border-[#e2ecec] bg-white text-[#4e6773] shadow-[0_1px_2px_rgba(22,48,63,0.04)] hover:border-[#b9d8d6] hover:bg-[#eaf3f3] hover:text-[#193f5b] lg:hidden"
        onClick={() => setMobileNavOpen(true)}
        aria-label="Open navigation menu"
      >
        <Menu className="size-5" />
      </Button>

      {/* Sidebar collapse / expand */}
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden size-10 shrink-0 rounded-xl border border-[#e2ecec] bg-white text-[#4e6773] shadow-[0_1px_2px_rgba(22,48,63,0.04)] hover:border-[#b9d8d6] hover:bg-[#eaf3f3] hover:text-[#193f5b] lg:inline-flex"
            />
          }
        >
          {collapsed ? (
            <PanelRight className="size-[18px]" />
          ) : (
            <PanelLeft className="size-[18px]" />
          )}
        </TooltipTrigger>

        <TooltipContent>
          {collapsed ? "Expand sidebar" : "Collapse sidebar"}
        </TooltipContent>
      </Tooltip>

      {/* Vertical divider */}
      <div className="hidden h-7 w-px shrink-0 bg-[#e6eeee] sm:block" aria-hidden="true" />

      {/* Breadcrumb + page title */}
      <div className="min-w-0 flex-1">
        <DashboardBreadcrumb role={role} />

        <h1 className="mt-0.5 truncate text-[14px] leading-tight font-semibold tracking-tight text-[#16303f] sm:text-[15px]">
          {pageTitle}
        </h1>
      </div>

      {/* Account */}
      <div className="shrink-0">
        <DashboardUserMenu role={role} />
      </div>

      {/* Mobile navigation drawer */}
      <DashboardMobileNav
        role={role}
        open={mobileNavOpen}
        onOpenChange={setMobileNavOpen}
      />
    </header>
  );
}
