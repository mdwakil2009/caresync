import type { ReactNode } from "react";

export const metadata = {
  title: {
    default: "Dashboard | CareSync",
    template: "%s | CareSync Dashboard",
  },
  description:
    "CareSync role-based dashboards for patients, operators and administrators.",
};

/** Route-group-free wrapper for every dashboard surface. */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return children;
}
