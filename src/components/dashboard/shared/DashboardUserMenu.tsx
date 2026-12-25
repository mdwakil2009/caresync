
"use client";

import Link from "next/link";
import {
  ChevronDown,
  LogOut,
  UserRound,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

import { getDashboardConfig } from "@/config/dashboard";
import type { DashboardRole } from "@/types/dashboard/shared.types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getFirstName, getInitials } from "@/lib/dashboard/utils";
import { useLogout } from "@/hooks/dashboard/useLogout";

import { useDashboardUser } from "./DashboardUserProvider";

export default function DashboardUserMenu({
  role,
  showName = true,
  align = "end",
}: {
  role: DashboardRole;
  showName?: boolean;
  align?: "start" | "end";
}) {
  const user = useDashboardUser();
  const { logout, isLoggingOut } = useLogout();

  if (!user) return null;

  const config = getDashboardConfig(role);
  const profileHref = `${config.path}/profile`;

  return (
    <DropdownMenu>
      {/* User Trigger */}
      <DropdownMenuTrigger
        className="group flex items-center gap-2 rounded-lg border border-transparent p-1 pr-2 outline-none transition-colors duration-200 hover:border-slate-200 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand/30 data-popup-open:border-slate-200 data-popup-open:bg-slate-50"
        aria-label="Open account menu"
      >
        <Avatar className="size-8 border border-slate-200">
          {user.image ? (
            <AvatarImage src={user.image} alt={user.name} />
          ) : null}
          <AvatarFallback className="bg-brand/10 text-[11px] font-bold text-brand">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>

        {showName && (
          <span className="hidden min-w-0 text-left xl:block">
            <span className="block truncate text-xs font-semibold leading-tight text-slate-800">
              {getFirstName(user.name)}
            </span>
            <span className="mt-0.5 block truncate text-[10px] text-slate-500">
              {config.label}
            </span>
          </span>
        )}

        <ChevronDown
          className="hidden size-3 shrink-0 text-slate-400 transition-transform duration-200 group-data-popup-open:rotate-180 sm:block"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>

      {/* Dropdown Panel */}
      <DropdownMenuContent
        align={align}
        sideOffset={8}
        className="w-[250px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/8 duration-150"
      >
        {/* Profile Information */}
        <DropdownMenuLabel className="rounded-lg bg-slate-50 p-2.5 font-normal">
          <div className="flex items-center gap-2.5">
            <Avatar className="size-10 shrink-0 border border-white shadow-sm ring-1 ring-slate-200">
              {user.image ? (
                <AvatarImage src={user.image} alt={user.name} />
              ) : null}
              <AvatarFallback className="bg-brand/10 text-xs font-bold text-brand">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-slate-900">
                {user.name}
              </p>
              <p className="mt-0.5 truncate text-[10px] text-slate-500">
                {user.email}
              </p>

              <span
                className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold ring-1 ${config.badgeClassName}`}
              >
                <config.roleIcon className="size-2.5" aria-hidden="true" />
                {config.label}
              </span>
            </div>
          </div>
        </DropdownMenuLabel>

        {/* Account Section */}
        <div className="p-1.5">
          <p className="px-2 pb-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
            Account
          </p>

          <DropdownMenuItem
            render={<Link href={profileHref} />}
            className="group/item flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-xs font-medium text-slate-700 outline-none transition-colors hover:bg-brand/5 focus:bg-brand/5 focus:text-brand"
          >
            <span className="flex size-7 items-center justify-center rounded-md bg-slate-100 text-slate-500 transition-colors group-hover/item:bg-brand/10 group-hover/item:text-brand">
              <UserRound className="size-3.5" />
            </span>

            <span className="flex-1">Profile Settings</span>

            <ArrowUpRight className="size-3 text-slate-300 transition-colors group-hover/item:text-brand" />
          </DropdownMenuItem>
        </div>

        <DropdownMenuSeparator className="mx-1 bg-slate-100" />

        {/* Account Security */}
        <div className="flex items-center gap-2 px-2.5 py-2">
          <ShieldCheck className="size-3.5 text-brand" />
          <span className="text-[10px] font-medium text-slate-500">
            CareSync Account
          </span>
        </div>

        <DropdownMenuSeparator className="mx-1 bg-slate-100" />

        {/* Logout */}
        <div className="p-1.5">
          <DropdownMenuItem
            variant="destructive"
            disabled={isLoggingOut}
            onClick={() => logout()}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-xs font-semibold text-red-600 outline-none transition-colors hover:bg-red-50 focus:bg-red-50 focus:text-red-600"
          >
            <span className="flex size-7 items-center justify-center rounded-md bg-red-50 text-red-500">
              <LogOut className="size-3.5" />
            </span>

            <span className="flex-1">
              {isLoggingOut ? "Logging out…" : "Log out"}
            </span>
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
