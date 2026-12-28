"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { HeartPulse, House, LogOut } from "lucide-react";

import { cn } from "@/lib/utils";
import { getDashboardConfig, isNavItemActive } from "@/config/dashboard";
import type { DashboardRole } from "@/types/dashboard/shared.types";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/dashboard/utils";
import { useLogout } from "@/hooks/dashboard/useLogout";

import { useDashboardUser } from "./DashboardUserProvider";

const springHover = {
  type: "spring" as const,
  stiffness: 380,
  damping: 24,
};

/* Premium CareSync Logo */
function CareSyncLogo({
  collapsed,
  portalLabel,
}: {
  collapsed: boolean;
  portalLabel: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <Link
      href="/"
      aria-label="CareSync Home"
      className={cn(
        "group relative flex min-w-0 items-center outline-none",
        collapsed ? "justify-center" : "gap-2.5",
      )}
    >
      <motion.span
        className="relative flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#193F5B] via-[#2C706E] to-[#378A88] text-white shadow-[0_12px_24px_-12px_rgba(25,63,91,0.7)] ring-1 ring-white/20 ring-inset"
        whileHover={shouldReduceMotion ? undefined : { scale: 1.05, rotate: -3 }}
        transition={springHover}
      >
        {!shouldReduceMotion && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(55,138,136,0.28),transparent_70%)] blur-lg"
            animate={{ opacity: [0.35, 0.7, 0.35] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />
        )}

        <HeartPulse className="relative size-5" strokeWidth={2.2} aria-hidden="true" />

        <span
          aria-hidden="true"
          className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-white bg-emerald-400"
        />
      </motion.span>

      {!collapsed && (
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-[18px] leading-none font-extrabold tracking-[-0.035em] text-[#16303f]">
            Care<span className="text-[#2c706e]">Sync</span>
          </span>
          <span className="mt-1.5 truncate text-[9.5px] font-bold tracking-[0.14em] text-[#8aa0aa] uppercase">
            {portalLabel}
          </span>
        </span>
      )}
    </Link>
  );
}

/* Main Sidebar */
export default function DashboardSidebar({
  role,
  collapsed,
}: {
  role: DashboardRole;
  collapsed: boolean;
}) {
  const config = getDashboardConfig(role);
  const user = useDashboardUser();

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col overflow-hidden lg:flex",
        "border-r border-[#e6eeee] bg-white",
        "transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        collapsed ? "w-[78px]" : "w-[264px]",
      )}
    >
      {/* Brand Header */}
      <div
        className={cn(
          "flex h-[68px] shrink-0 items-center border-b border-[#eef4f4] px-4",
          collapsed && "justify-center px-3",
        )}
      >
        <CareSyncLogo collapsed={collapsed} portalLabel={config.portalLabel} />
      </div>

      {/* User Profile */}
      {user && (
        <div className={cn("shrink-0 px-3 pt-3", collapsed && "px-3")}>
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <span className="mx-auto flex w-fit cursor-default items-center justify-center rounded-2xl p-1">
                    <span className="relative">
                      <Avatar className="size-10 border-2 border-white shadow-[0_8px_18px_-10px_rgba(25,63,91,0.5)] ring-1 ring-[#e2ecec]">
                        {user.image ? (
                          <AvatarImage src={user.image} alt={user.name} />
                        ) : null}
                        <AvatarFallback className="bg-[#eaf3f3] text-[11px] font-bold text-[#193f5b]">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-white bg-emerald-400" />
                    </span>
                  </span>
                }
              />
              <TooltipContent side="right" className="max-w-[240px]">
                <p className="truncate text-xs font-semibold">{user.name}</p>
                <p className="mt-0.5 truncate text-[11px] opacity-80">
                  {user.email}
                </p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <div className="rounded-2xl border border-[#e2ecec] bg-gradient-to-br from-[#f6fafa] to-[#eaf3f3] p-3">
              <div className="flex items-center gap-2.5">
                <span className="relative shrink-0">
                  <Avatar className="size-10 border-2 border-white shadow-[0_8px_18px_-10px_rgba(25,63,91,0.5)] ring-1 ring-[#dce9e9]">
                    {user.image ? (
                      <AvatarImage src={user.image} alt={user.name} />
                    ) : null}
                    <AvatarFallback className="bg-[#eaf3f3] text-[11px] font-bold text-[#193f5b]">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-white bg-emerald-400" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-[#16303f]">
                    {user.name}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-[#6b838e]">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-[#d9e8e7] pt-2.5">
                <span className="text-[9.5px] font-bold tracking-[0.12em] text-[#8aa0aa] uppercase">
                  Account Role
                </span>

                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10.5px] font-semibold text-[#193f5b] shadow-[0_4px_10px_-6px_rgba(25,63,91,0.4)] ring-1 ring-[#2c706e]/10",
                  )}
                >
                  <config.roleIcon className="size-3" aria-hidden="true" />
                  {config.label}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav
        aria-label="Dashboard navigation"
        className="cs-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 pt-4 pb-3"
      >
        {!collapsed && (
          <div className="mb-2 flex items-center justify-between px-2.5">
            <p className="text-[10px] font-bold tracking-[0.16em] text-[#8aa0aa] uppercase">
              Workspace
            </p>
            <span className="size-1.5 rounded-full bg-[#378a88]" />
          </div>
        )}

        <SidebarNav role={role} collapsed={collapsed} />
      </nav>

      {/* Bottom Actions */}
      <div className="shrink-0 border-t border-[#eef4f4] px-3 py-3">
        {!collapsed && (
          <p className="mb-1.5 px-2.5 text-[10px] font-bold tracking-[0.16em] text-[#8aa0aa] uppercase">
            Quick Access
          </p>
        )}

        <SidebarHome collapsed={collapsed} />
        <SidebarLogout collapsed={collapsed} />
      </div>
    </aside>
  );
}

/* Home */
function SidebarHome({ collapsed }: { collapsed: boolean }) {
  const link = (
    <Link
      href="/"
      aria-label="Home"
      className={cn(
        "group flex h-10 items-center gap-3 rounded-xl px-2.5",
        "text-[13px] font-medium text-[#4e6773] outline-none",
        "transition-colors duration-150 hover:bg-[#eaf3f3] hover:text-[#193f5b]",
        "focus-visible:ring-2 focus-visible:ring-[#378a88]/40",
        collapsed && "justify-center px-0",
      )}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg text-[#7b929d] transition-colors group-hover:text-[#2c706e]">
        <House size={17} strokeWidth={1.9} aria-hidden="true" />
      </span>
      {!collapsed && <span>Home</span>}
    </Link>
  );

  if (!collapsed) return link;

  return (
    <Tooltip>
      <TooltipTrigger render={link} />
      <TooltipContent side="right">Home</TooltipContent>
    </Tooltip>
  );
}

/* Logout */
function SidebarLogout({ collapsed }: { collapsed: boolean }) {
  const { logout, isLoggingOut } = useLogout();

  const button = (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => logout()}
      disabled={isLoggingOut}
      aria-label="Logout"
      className={cn(
        "group h-10 w-full justify-start gap-3 rounded-xl px-2.5",
        "text-[13px] font-medium text-red-600 hover:bg-red-50 hover:text-red-600",
        "focus-visible:ring-2 focus-visible:ring-red-200",
        collapsed && "justify-center px-0",
      )}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-red-50/80 text-red-500 transition-colors group-hover:bg-red-100">
        <LogOut size={16} strokeWidth={1.9} aria-hidden="true" />
      </span>
      {!collapsed && (
        <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
      )}
    </Button>
  );

  if (!collapsed) return button;

  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent side="right">Logout</TooltipContent>
    </Tooltip>
  );
}

/* Navigation Items */
export function SidebarNav({
  role,
  collapsed = false,
  onNavigate,
}: {
  role: DashboardRole;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const config = getDashboardConfig(role);

  return (
    <ul className="space-y-1">
      {config.nav.map((item) => {
        const active = isNavItemActive(pathname, item.href);

        const link = (
          <Link
            href={item.href}
            onClick={onNavigate}
            aria-label={item.title}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group relative flex h-10 items-center gap-2.5 rounded-xl px-2.5",
              "text-[13px] outline-none transition-all duration-200",
              "focus-visible:ring-2 focus-visible:ring-[#378a88]/40",
              collapsed && "justify-center px-0",
              active
                ? "font-semibold text-white"
                : "font-medium text-[#4e6773] hover:bg-[#eaf3f3] hover:text-[#193f5b]",
            )}
          >
            {active && (
              <motion.span
                layoutId="dashboard-sidebar-active"
                aria-hidden="true"
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#193F5B] via-[#235569] to-[#2C706E] shadow-[0_12px_24px_-14px_rgba(25,63,91,0.75)]"
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
              />
            )}

            <span
              className={cn(
                "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors duration-200",
                active
                  ? "bg-white/12 text-white"
                  : "text-[#7b929d] group-hover:text-[#2c706e]",
              )}
            >
              <item.icon size={17} strokeWidth={1.9} aria-hidden="true" />
            </span>

            {!collapsed && (
              <span className="relative z-10 min-w-0 flex-1 truncate">
                {item.title}
              </span>
            )}

            {active && !collapsed && (
              <span
                aria-hidden="true"
                className="relative z-10 size-1.5 shrink-0 rounded-full bg-white/80"
              />
            )}
          </Link>
        );

        return (
          <li key={item.href}>
            {collapsed ? (
              <Tooltip>
                <TooltipTrigger render={link} />
                <TooltipContent side="right">{item.title}</TooltipContent>
              </Tooltip>
            ) : (
              link
            )}
          </li>
        );
      })}
    </ul>
  );
}
