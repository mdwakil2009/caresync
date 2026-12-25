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
 * Compact white header — sidebar toggle, vertical divider, breadcrumb with
 * the current page title underneath, and the account menu on the right.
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
    <header className="sticky top-0 z-40 flex h-14 w-full shrink-0 items-center gap-2.5 border-b border-slate-200/80 bg-white px-3 sm:px-4">
      {/* Mobile navigation */}
      <Button
        variant="ghost"
        size="icon"
        className="size-8 shrink-0 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
        onClick={() => setMobileNavOpen(true)}
        aria-label="Open navigation menu"
      >
        <Menu className="size-[18px]" />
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
              className="hidden size-8 shrink-0 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-brand-dark lg:inline-flex"
            />
          }
        >
          {collapsed ? (
            <PanelRight className="size-[17px]" />
          ) : (
            <PanelLeft className="size-[17px]" />
          )}
        </TooltipTrigger>

        <TooltipContent>
          {collapsed ? "Expand sidebar" : "Collapse sidebar"}
        </TooltipContent>
      </Tooltip>

      {/* Vertical divider */}
      <div className="h-6 w-px shrink-0 bg-slate-200" aria-hidden="true" />

      {/* Breadcrumb + page title */}
      <div className="min-w-0 flex-1">
        <DashboardBreadcrumb role={role} />

        <h1 className="truncate text-[13.5px] font-semibold leading-tight tracking-tight text-slate-900 sm:text-sm">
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
