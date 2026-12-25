
import type { LucideIcon } from "lucide-react";

/** The three dashboard surfaces a signed-in user can belong to. */
export type DashboardRole = "patient" | "operator" | "admin";

/**
 * The raw role stored on the better-auth user record.
 * "User" is the default role and maps to the patient dashboard.
 */
export type SessionRole = "Admin" | "Operator" | "User";

/** A single entry in a role-specific sidebar navigation. */
export type DashboardNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

/** The authenticated user exposed to the dashboard shell. */
export type DashboardUser = {
  name: string;
  email: string;
  image: string | null;
  role: DashboardRole;
};

/** Accent used to tint the icon tile of a statistics card. */
export type DashboardStatTone =
  | "brand"
  | "blue"
  | "amber"
  | "emerald"
  | "violet"
  | "rose";

/** Placeholder statistic rendered on a role overview page. */
export type DashboardStat = {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  tone: DashboardStatTone;
};

/** A single entry in a "recent activity" feed. */
export type DashboardActivityItem = {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  icon: LucideIcon;
};
