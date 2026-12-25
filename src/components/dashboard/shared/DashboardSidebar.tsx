
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { House, LogOut } from "lucide-react";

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

const BRAND = "#1746A2";

const springHover = {
  type: "spring" as const,
  stiffness: 400,
  damping: 20,
};

/* Premium CareSync Logo */
function CareSyncLogo({ collapsed }: { collapsed: boolean }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className="relative flex shrink-0 items-center"
      whileHover={shouldReduceMotion ? undefined : { scale: 1.025 }}
      transition={springHover}
    >
      {!shouldReduceMotion && !collapsed && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(23,70,162,0.12),transparent_70%)] blur-xl"
          animate={{ opacity: [0.15, 0.3, 0.15] }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}

      <Link
        href="/"
        aria-label="CareSync Home"
        className={cn(
          "group relative flex items-center",
          collapsed ? "justify-center" : "gap-2"
        )}
      >
        <motion.svg
          viewBox="0 0 112 92"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={cn(
            "shrink-0",
            collapsed ? "h-8 w-9" : "h-8 w-10"
          )}
          whileHover={shouldReduceMotion ? undefined : { rotate: -3 }}
          transition={springHover}
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="care-heart-sidebar"
              x1="42"
              y1="42"
              x2="70"
              y2="65"
            >
              <stop stopColor="#1746A2" />
              <stop offset="1" stopColor="#0D9488" />
            </linearGradient>
          </defs>

          <path
            d="M27 73H85C99 73 107 63 107 50C107 37 98 28 85 27C82 12 70 4 56 4C41 4 29 14 27 29C13 30 5 40 5 52C5 64 14 73 27 73Z"
            stroke={BRAND}
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <circle cx="36" cy="39" r="5.5" stroke={BRAND} strokeWidth="3" />

          <path
            d="M24 62V57C24 50 29 46 36 46C40 46 43 48 45 51"
            stroke={BRAND}
            strokeWidth="3"
            strokeLinecap="round"
          />

          <circle cx="76" cy="39" r="5.5" stroke={BRAND} strokeWidth="3" />

          <path
            d="M88 62V57C88 50 83 46 76 46C72 46 69 48 67 51"
            stroke={BRAND}
            strokeWidth="3"
            strokeLinecap="round"
          />

          <motion.path
            d="M56 65L43 53C35 45 46 36 56 47C66 36 77 45 69 53L56 65Z"
            fill="url(#care-heart-sidebar)"
            stroke={BRAND}
            strokeWidth="2.5"
            strokeLinejoin="round"
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
            }}
            animate={
              shouldReduceMotion ? undefined : { scale: [1, 1.07, 1] }
            }
            transition={{
              duration: 1.8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          <path
            d="M41 19C49 12 63 12 71 19"
            stroke={BRAND}
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          <path
            d="M66 13L72 19L65 23"
            stroke={BRAND}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>

        {!collapsed && (
          <span className="flex min-w-0 flex-col">
            <span className="flex items-center gap-1.5 text-[19px] font-extrabold leading-none tracking-[-1px]">
              <span className="bg-gradient-to-r from-[#1746A2] via-[#0D9488] to-[#1746A2] bg-clip-text text-transparent">
                CareSync
              </span>

              <span className="relative flex size-1.5">
                {!shouldReduceMotion && (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-emerald-400"
                    animate={{ scale: [1, 2], opacity: [0.6, 0] }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                )}
                <span className="relative size-1.5 rounded-full bg-emerald-500" />
              </span>
            </span>

            <span className="mt-1 text-[7px] font-semibold uppercase tracking-[1.5px] text-slate-400">
              Connected Healthcare
            </span>
          </span>
        )}
      </Link>
    </motion.div>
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
        "sticky top-0 hidden h-dvh shrink-0 flex-col overflow-hidden",
        "border-r border-slate-200/80 bg-white",
        "transition-[width] duration-300 ease-in-out lg:flex",
        collapsed ? "w-[68px]" : "w-[250px]"
      )}
    >
      {/* Brand Header */}
      <div
        className={cn(
          "flex h-[56px] shrink-0 items-center border-b border-slate-100 px-3",
          collapsed && "justify-center px-2"
        )}
      >
        <CareSyncLogo collapsed={collapsed} />
      </div>

      {/* User Profile */}
      {user && (
        <div className={cn("shrink-0 px-2.5 pt-2.5", collapsed && "px-2")}>
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <span className="mx-auto flex w-fit cursor-default items-center justify-center rounded-lg p-1">
                    <Avatar className="size-8 border border-slate-200">
                      {user.image ? (
                        <AvatarImage src={user.image} alt={user.name} />
                      ) : null}
                      <AvatarFallback className="bg-brand/10 text-[10px] font-bold text-brand">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                  </span>
                }
              />
              <TooltipContent side="right" className="max-w-[220px]">
                <p className="truncate text-xs font-semibold">{user.name}</p>
                <p className="truncate text-[10px] opacity-80">
                  {user.email}
                </p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-2 transition-colors hover:bg-slate-50">
              <div className="flex items-center gap-2">
                <Avatar className="size-8 shrink-0 border border-white shadow-sm ring-1 ring-slate-200">
                  {user.image ? (
                    <AvatarImage src={user.image} alt={user.name} />
                  ) : null}
                  <AvatarFallback className="bg-brand/10 text-[10px] font-bold text-brand">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-semibold text-slate-900">
                    {user.name}
                  </p>
                  <p className="truncate text-[9px] text-slate-500">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between border-t border-slate-200/70 pt-1.5">
                <span className="text-[8px] font-semibold uppercase tracking-wider text-slate-400">
                  Account Role
                </span>

                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5",
                    "bg-white text-[9px] font-semibold text-brand-dark ring-1 ring-slate-200"
                  )}
                >
                  <config.roleIcon size={10} aria-hidden="true" />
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
        className="min-h-0 flex-1 overflow-hidden px-2 pb-2 pt-3"
      >
        {!collapsed && (
          <div className="mb-1 flex items-center justify-between px-2">
            <p className="text-[9px] font-bold uppercase tracking-[1.3px] text-slate-400">
              Workspace
            </p>
            <span className="size-1.5 rounded-full bg-emerald-400" />
          </div>
        )}

        <SidebarNav role={role} collapsed={collapsed} />
      </nav>

      {/* Bottom Actions */}
      <div
        className={cn(
          "shrink-0 border-t border-slate-100 px-2 py-2",
          collapsed && "px-2"
        )}
      >
        {!collapsed && (
          <p className="mb-1 px-2 text-[8px] font-bold uppercase tracking-[1.3px] text-slate-400">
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
        "group flex h-8 items-center gap-2 rounded-md px-2",
        "text-[11px] font-medium text-slate-600 outline-none",
        "transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900",
        "focus-visible:ring-2 focus-visible:ring-brand/40",
        collapsed && "justify-center px-0"
      )}
    >
      <House size={15} strokeWidth={1.9} aria-hidden="true" />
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
        "h-8 w-full justify-start gap-2 rounded-md px-2",
        "text-[11px] font-medium text-red-500 transition-colors",
        "hover:bg-red-50 hover:text-red-600",
        "focus-visible:ring-2 focus-visible:ring-red-200",
        collapsed && "justify-center px-0"
      )}
    >
      <LogOut size={15} strokeWidth={1.9} aria-hidden="true" />
      {!collapsed && (
        <span>{isLoggingOut ? "Logging out…" : "Logout"}</span>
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
    <ul className="space-y-0.5">
      {config.nav.map((item) => {
        const active = isNavItemActive(pathname, item.href);

        const link = (
          <Link
            href={item.href}
            onClick={onNavigate}
            aria-label={item.title}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group relative flex h-8 items-center gap-2 rounded-md px-2",
              "text-[11px] font-medium outline-none transition-all duration-150",
              "focus-visible:ring-2 focus-visible:ring-brand/40",
              collapsed && "justify-center px-0",
              active
                ? "bg-brand/10 font-semibold text-brand-dark"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            )}
          >
            {active && (
              <motion.span
                layoutId="dashboard-sidebar-active"
                aria-hidden="true"
                className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-brand"
                transition={{ duration: 0.2 }}
              />
            )}

            <span
              className={cn(
                "flex size-5 shrink-0 items-center justify-center transition-colors",
                active
                  ? "text-brand"
                  : "text-slate-400 group-hover:text-slate-700"
              )}
            >
              <item.icon size={15} strokeWidth={1.9} aria-hidden="true" />
            </span>

            {!collapsed && (
              <span className="min-w-0 flex-1 truncate">{item.title}</span>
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
