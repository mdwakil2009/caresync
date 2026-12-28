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
        className="group flex items-center gap-2.5 rounded-2xl border border-transparent p-1 pr-1 outline-none transition-all duration-200 hover:border-[#e2ecec] hover:bg-[#f6fafa] focus-visible:ring-2 focus-visible:ring-[#378a88]/35 data-popup-open:border-[#e2ecec] data-popup-open:bg-[#f6fafa] sm:pr-2.5"
        aria-label="Open account menu"
      >
        <span className="relative">
          <Avatar className="size-9 border-2 border-white shadow-[0_8px_18px_-10px_rgba(25,63,91,0.5)] ring-1 ring-[#dce9e9]">
            {user.image ? (
              <AvatarImage src={user.image} alt={user.name} />
            ) : null}
            <AvatarFallback className="bg-[#eaf3f3] text-[11px] font-bold text-[#193f5b]">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          <span
            className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-white bg-emerald-400"
            aria-hidden="true"
          />
        </span>

        {showName && (
          <span className="hidden min-w-0 text-left xl:block">
            <span className="block truncate text-[12.5px] leading-tight font-semibold text-[#16303f]">
              {getFirstName(user.name)}
            </span>
            <span className="mt-0.5 block truncate text-[10.5px] font-medium text-[#6b838e]">
              {config.label}
            </span>
          </span>
        )}

        <span className="hidden size-6 items-center justify-center rounded-lg bg-[#f3f8f8] text-[#7b929d] transition-colors group-hover:bg-white sm:flex">
          <ChevronDown
            className="size-3.5 shrink-0 transition-transform duration-200 group-data-popup-open:rotate-180"
            aria-hidden="true"
          />
        </span>
      </DropdownMenuTrigger>

      {/* Dropdown Panel */}
      <DropdownMenuContent
        align={align}
        sideOffset={10}
        className="w-[276px] rounded-2xl border-[#e2ecec] p-2"
      >
        {/* Profile Information */}
        <DropdownMenuLabel className="rounded-xl border border-[#e2ecec] bg-gradient-to-br from-[#f6fafa] to-[#eaf3f3] p-3 font-normal">
          <div className="flex items-center gap-3">
            <Avatar className="size-11 shrink-0 border-2 border-white shadow-sm ring-1 ring-[#dce9e9]">
              {user.image ? (
                <AvatarImage src={user.image} alt={user.name} />
              ) : null}
              <AvatarFallback className="bg-[#eaf3f3] text-xs font-bold text-[#193f5b]">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-[#16303f]">
                {user.name}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[#6b838e]">
                {user.email}
              </p>

              <span
                className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${config.badgeClassName}`}
              >
                <config.roleIcon className="size-2.5" aria-hidden="true" />
                {config.label}
              </span>
            </div>
          </div>
        </DropdownMenuLabel>

        {/* Account Section */}
        <div className="p-1 pt-2">
          <p className="px-2.5 pb-1.5 text-[10px] font-bold tracking-[0.12em] text-[#8aa0aa] uppercase">
            Account
          </p>

          <DropdownMenuItem
            render={<Link href={profileHref} />}
            className="group/item flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2.5 text-[13px] font-medium text-[#35505e] outline-none transition-colors hover:bg-[#eaf3f3] focus:bg-[#eaf3f3] focus:text-[#193f5b]"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#f1f7f7] text-[#5c7482] transition-colors group-hover/item:bg-white group-hover/item:text-[#2c706e] group-hover/item:shadow-sm">
              <UserRound className="size-4" />
            </span>

            <span className="flex-1">Profile Settings</span>

            <ArrowUpRight className="size-3.5 text-[#a4b7be] transition-colors group-hover/item:text-[#2c706e]" />
          </DropdownMenuItem>
        </div>

        <DropdownMenuSeparator className="mx-1 bg-[#eef4f4]" />

        {/* Account Security */}
        <div className="flex items-center gap-2 px-3 py-2.5">
          <ShieldCheck className="size-4 text-[#2c706e]" />
          <span className="text-[11px] font-medium text-[#6b838e]">
            CareSync Account
          </span>
          <span
            className="ml-auto size-1.5 rounded-full bg-emerald-400"
            aria-hidden="true"
          />
        </div>

        <DropdownMenuSeparator className="mx-1 bg-[#eef4f4]" />

        {/* Logout */}
        <div className="p-1 pt-2">
          <DropdownMenuItem
            variant="destructive"
            disabled={isLoggingOut}
            onClick={() => logout()}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2.5 text-[13px] font-semibold text-red-600 outline-none transition-colors hover:bg-red-50 focus:bg-red-50 focus:text-red-600"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-red-50 text-red-500">
              <LogOut className="size-4" />
            </span>

            <span className="flex-1">
              {isLoggingOut ? "Logging out..." : "Log out"}
            </span>
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
