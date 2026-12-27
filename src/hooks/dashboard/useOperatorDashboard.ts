
import {
  CalendarClock,
  CalendarDays,
  ClipboardList,
  Users,
} from "lucide-react";

import {
  getMyPatients,
  getOperatorAnalytics,
  getOwnDoctorSlots,
} from "@/lib/actions/dashboard/operator.action";

import type { OperatorDashboardState } from "@/types/dashboard/operator.types";

export async function getOperatorDashboard(): Promise<OperatorDashboardState> {
  const [analyticsResult, patientsResult, slotsResult] =
    await Promise.all([
      getOperatorAnalytics(),
      getMyPatients(),
      getOwnDoctorSlots(),
    ]);

  const analytics = analyticsResult.analytics;
  const patients = patientsResult.patients || [];
  const slots = slotsResult.slots || [];

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
  }).format(new Date());

  const todaySlots = slots.filter(
    (slot: { date?: string }) => slot.date === today,
  );

  const openSlots = slots.filter(
    (slot: { status?: string }) => slot.status === "available",
  );

  return {
    stats: [
      {
        title: "Today's Schedule",
        value: String(todaySlots.length),
        description: "Slots scheduled for today.",
        icon: CalendarDays,
        tone: "brand",
      },
      {
        title: "Open Slots",
        value: String(openSlots.length),
        description: "Available consultation slots.",
        icon: CalendarClock,
        tone: "blue",
      },
      {
        title: "Patients",
        value: String(patientsResult.count || 0),
        description: "Confirmed appointment records.",
        icon: Users,
        tone: "emerald",
      },
      {
        title: "Total Appointments",
        value: analyticsResult.success
          ? String(analytics.totalAppointments)
          : "—",
        description: "Confirmed consultations.",
        icon: ClipboardList,
        tone: "violet",
      },
    ],
    todaySchedule: [],
    upcomingPatients: patients.map(
      (item: {
        _id: string;
        date: string;
        startTime: string;
        patient?: {
          _id: string;
          name: string;
          email: string;
        } | null;
      }) => ({
        id: item._id,
        name: item.patient?.name || "Unknown Patient",
        email: item.patient?.email || "",
        lastVisitAt: null,
        nextAppointmentAt: `${item.date} ${item.startTime}`,
      }),
    ),
    recentActivity: [],
    isLoading: false,
  };
}
