
import type { LucideIcon } from "lucide-react";
import {
  Building2,
  CalendarClock,
  CalendarDays,
  CreditCard,
  HeartPulse,
  LayoutDashboard,
  MessageSquare,
  Receipt,
  Settings,
  ShieldCheck,
  Stethoscope,
  TrendingUp,
  Users,
} from "lucide-react";

import type {
  DashboardNavItem,
  DashboardRole,
} from "@/types/dashboard/shared.types";

/** Everything the shell needs to know about one role's dashboard. */
export type DashboardConfig = {
  role: DashboardRole;
  /** Canonical route of this dashboard, e.g. `/dashboard/patient`. */
  path: string;
  /** Short role name, e.g. `Patient`. */
  label: string;
  /** Personality label shown in the sidebar, e.g. `Patient Portal`. */
  portalLabel: string;
  /** Healthcare icon representing this role. */
  roleIcon: LucideIcon;
  /** Role chip colors — kept consistent with the public Navbar badges. */
  badgeClassName: string;
  nav: DashboardNavItem[];
};

/**
 * Role-based navigation.
 * Every href must match a real route under `src/app/dashboard`.
 */
export const DASHBOARD_ROLES: Record<DashboardRole, DashboardConfig> = {
  patient: {
    role: "patient",
    path: "/dashboard/patient",
    label: "Patient",
    portalLabel: "Patient Portal",
    roleIcon: HeartPulse,
    badgeClassName: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
    nav: [
      {
        title: "Overview",
        href: "/dashboard/patient",
        icon: LayoutDashboard,
      },
      {
        title: "My Appointments",
        href: "/dashboard/patient/appointments",
        icon: CalendarDays,
      },
      {
        title: "Payment History",
        href: "/dashboard/patient/payments",
        icon: CreditCard,
      },
      {
        title: "Profile Settings",
        href: "/dashboard/patient/profile",
        icon: Settings,
      },
    ],
  },

  operator: {
    role: "operator",
    path: "/dashboard/operator",
    label: "Operator",
    portalLabel: "Operator Console",
    roleIcon: Stethoscope,
    badgeClassName:
      "bg-[#EAF3F3] text-[#193F5B] ring-[#2C706E]/15",
    nav: [
      {
        title: "Overview",
        href: "/dashboard/operator",
        icon: LayoutDashboard,
      },
      {
        title: "Manage Slots",
        href: "/dashboard/operator/slots",
        icon: CalendarClock,
      },
      {
        title: "My Patients",
        href: "/dashboard/operator/patients",
        icon: Users,
      },
      {
        title: "Earnings & Analytics",
        href: "/dashboard/operator/earnings",
        icon: TrendingUp,
      },
      {
        title: "Profile Settings",
        href: "/dashboard/operator/profile",
        icon: Settings,
      },
    ],
  },

  admin: {
    role: "admin",
    path: "/dashboard/admin",
    label: "Admin",
    portalLabel: "Admin Console",
    roleIcon: ShieldCheck,
    badgeClassName: "bg-violet-50 text-violet-700 ring-violet-600/10",
    nav: [
      {
        title: "Overview",
        href: "/dashboard/admin",
        icon: LayoutDashboard,
      },
      {
        title: "Manage Doctors",
        href: "/dashboard/admin/doctors",
        icon: Stethoscope,
      },
      {
        title: "Manage Users",
        href: "/dashboard/admin/users",
        icon: Users,
      },
      {
        title: "Appointments",
        href: "/dashboard/admin/appointments",
        icon: CalendarDays,
      },
      {
        title: "Transactions",
        href: "/dashboard/admin/transactions",
        icon: Receipt,
      },
      {
        title: "Departments",
        href: "/dashboard/admin/departments",
        icon: Building2,
      },
      {
        title: "Analytics",
        href: "/dashboard/admin/analytics",
        icon: TrendingUp,
      },
      {
        title: "Messages",
        href: "/dashboard/admin/messages",
        icon: MessageSquare,
      },
      {
        title: "Profile Settings",
        href: "/dashboard/admin/profile",
        icon: Settings,
      },
    ],
  },
};

export function getDashboardConfig(role: DashboardRole): DashboardConfig {
  return DASHBOARD_ROLES[role];
}

export function getDashboardPath(role: DashboardRole): string {
  return DASHBOARD_ROLES[role].path;
}

/**
 * Maps the better-auth role stored on the session user to a dashboard role.
 * Case-insensitive so values edited directly in MongoDB still resolve.
 * Unknown or missing roles fall back to the patient dashboard ("User").
 */
export function normalizeSessionRole(role: unknown): DashboardRole {
  if (typeof role !== "string") return "patient";

  const value = role.trim().toLowerCase();

  if (value === "admin") return "admin";
  if (value === "operator") return "operator";

  return "patient";
}

/** Titles for secondary routes that live outside the primary nav list. */
const SECONDARY_PAGE_TITLES: Record<string, string> = {
  "/dashboard/operator/schedule": "My Schedule",
  "/dashboard/operator/prescriptions": "Prescriptions",
  "/dashboard/patient/saved-specialists": "Saved Specialists",
};

/** Secondary routes that should keep their parent nav item highlighted. */
const NAV_ALIASES: Record<string, string> = {
  "/dashboard/operator/schedule": "/dashboard/operator/slots",
};

/** Finds the nav item that owns the current pathname, if any. */
export function findNavItem(
  pathname: string,
  role: DashboardRole
): DashboardNavItem | undefined {
  const nav = DASHBOARD_ROLES[role].nav;
  const aliasTarget = NAV_ALIASES[pathname];

  if (aliasTarget) {
    const aliasedItem = nav.find((item) => item.href === aliasTarget);

    if (aliasedItem) return aliasedItem;
  }

  return nav.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
}

/** Human-readable page title for the header, derived from the pathname. */
export function getPageTitle(pathname: string, role: DashboardRole): string {
  const exact = DASHBOARD_ROLES[role].nav.find(
    (item) => item.href === pathname
  );

  if (exact) return exact.title;

  const secondaryTitle = SECONDARY_PAGE_TITLES[pathname];
  if (secondaryTitle) return secondaryTitle;

  const partial = findNavItem(pathname, role);
  if (partial && partial.href !== DASHBOARD_ROLES[role].path) {
    return partial.title;
  }

  const segments = pathname.split("/").filter(Boolean);
  const last = segments[segments.length - 1];

  if (!last) return "Overview";

  return last
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** Whether a sidebar link should render as active for the current pathname. */
export function isNavItemActive(pathname: string, href: string): boolean {
  if (pathname === href) return true;

  // The dashboard root would otherwise match every nested route.
  if (href.split("/").length <= 3) return false;

  return pathname.startsWith(`${href}/`);
}
