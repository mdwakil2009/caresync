import {
  CalendarClock,
  CalendarDays,
  ClipboardList,
  Users,
} from "lucide-react";

import type { OperatorDashboardState } from "@/types/dashboard/operator.types";

/**
 * Data layer placeholder for the operator overview page.
 *
 * Called from the server page; returns the typed empty state that the UI
 * renders today. Replace the literals with real queries when the data layer
 * lands — no mock values are produced here.
 */
export function useOperatorDashboard(): OperatorDashboardState {
  return {
    stats: [
      {
        title: "Today's Schedule",
        value: "—",
        description: "No slots created yet.",
        icon: CalendarDays,
        tone: "brand",
      },
      {
        title: "Open Slots",
        value: "—",
        description: "Availability not configured yet.",
        icon: CalendarClock,
        tone: "blue",
      },
      {
        title: "Patients",
        value: "—",
        description: "No patients assigned yet.",
        icon: Users,
        tone: "emerald",
      },
      {
        title: "Prescriptions",
        value: "—",
        description: "No prescriptions issued yet.",
        icon: ClipboardList,
        tone: "violet",
      },
    ],
    todaySchedule: [],
    upcomingPatients: [],
    recentActivity: [],
    isLoading: false,
  };
}
