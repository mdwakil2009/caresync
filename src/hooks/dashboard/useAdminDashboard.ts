import {
  BadgeCheck,
  Receipt,
  TrendingUp,
  Users,
} from "lucide-react";

import type { AdminDashboardState } from "@/types/dashboard/admin.types";

export function useAdminDashboard(): AdminDashboardState {
  return {
    stats: [
      {
        title: "Registered Users",
        value: "—",
        description: "User counts appear once analytics connect.",
        icon: Users,
        tone: "brand",
      },
      {
        title: "Pending Verifications",
        value: "—",
        description: "No verification requests waiting.",
        icon: BadgeCheck,
        tone: "amber",
      },
      {
        title: "Platform Appointments",
        value: "—",
        description: "Appointment totals appear once connected.",
        icon: TrendingUp,
        tone: "blue",
      },
      {
        title: "Revenue",
        value: "—",
        description: "No transactions recorded yet.",
        icon: Receipt,
        tone: "violet",
      },
    ],
    pendingVerifications: [],
    recentAppointments: [],
    recentActivity: [],
    isLoading: false,
  };
}
