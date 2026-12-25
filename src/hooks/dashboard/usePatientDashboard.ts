import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
} from "lucide-react";

import type { PatientDashboardState } from "@/types/dashboard/patient.types";

/**
 * Data layer placeholder for the patient overview page.
 *
 * Called from the server page; returns the typed empty state that the UI
 * renders today. Replace the literals with real queries when the data layer
 * lands — no mock values are produced here.
 */
export function usePatientDashboard(): PatientDashboardState {
  return {
    stats: [
      {
        title: "Total Appointments",
        value: "—",
        description: "No appointments recorded yet.",
        icon: CalendarDays,
        tone: "brand",
      },
      {
        title: "Upcoming",
        value: "—",
        description: "Nothing scheduled at the moment.",
        icon: Clock3,
        tone: "blue",
      },
      {
        title: "Completed",
        value: "—",
        description: "No completed visits yet.",
        icon: CheckCircle2,
        tone: "emerald",
      },
      {
        title: "Total Spent",
        value: "—",
        description: "No payment history yet.",
        icon: CreditCard,
        tone: "amber",
      },
    ],
    upcomingAppointments: [],
    recentActivity: [],
    isLoading: false,
  };
}
