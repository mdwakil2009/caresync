
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
} from "lucide-react";
import { unstable_rethrow } from "next/navigation";

import { getMyAppointments } from "@/lib/actions/dashboard/operator.action";
import {
  formatCurrency,
  formatDoctorName,
  getSlotEndTimestamp,
  getSlotStartTimestamp,
} from "@/lib/appointments/format";
import type { AppointmentRecord } from "@/types/appointments";
import type {
  PatientAppointment,
  PatientAppointmentStatus,
  PatientDashboardState,
} from "@/types/dashboard/patient.types";

function normalizeStatus(status: string): PatientAppointmentStatus {
  const normalized = status.trim().toLowerCase().replace(/\s+/g, "-");

  if (
    normalized === "pending" ||
    normalized === "confirmed" ||
    normalized === "in-progress" ||
    normalized === "completed"
  ) {
    return normalized;
  }

  if (normalized === "cancelled" || normalized === "canceled") {
    return "cancelled";
  }

  return "pending";
}

function toIsoString(value?: string | Date | null): string | null {
  if (!value) return null;

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString();
}

function createEmptyStats(): PatientDashboardState["stats"] {
  return [
    {
      title: "Total Appointments",
      value: "—",
      description: "Appointment data is unavailable.",
      icon: CalendarDays,
      tone: "brand",
    },
    {
      title: "Upcoming",
      value: "—",
      description: "Upcoming data is unavailable.",
      icon: Clock3,
      tone: "blue",
    },
    {
      title: "Completed",
      value: "—",
      description: "Completed data is unavailable.",
      icon: CheckCircle2,
      tone: "emerald",
    },
    {
      title: "Total Spent",
      value: "—",
      description: "Payment data is unavailable.",
      icon: CreditCard,
      tone: "amber",
    },
  ];
}

function createRecentActivity(appointments: AppointmentRecord[]) {
  return appointments
    .flatMap((appointment) => {
      const doctorName = appointment.doctor?.name
        ? formatDoctorName(appointment.doctor.name)
        : "your specialist";

      const activities = [];
      const bookingTimestamp = toIsoString(appointment.createdAt);

      if (bookingTimestamp) {
        activities.push({
          id: `booking-${appointment._id}`,
          title: "Appointment booked",
          description: `Your consultation with ${doctorName} has been added to your appointments.`,
          timestamp: bookingTimestamp,
          icon: CalendarDays,
        });
      }

      const paymentTimestamp = toIsoString(appointment.paidAt);

      if (
        appointment.paymentStatus === "Paid" &&
        paymentTimestamp
      ) {
        activities.push({
          id: `payment-${appointment._id}`,
          title: "Payment confirmed",
          description: `${formatCurrency(
            appointment.paidAmount ?? appointment.fee,
          )} payment for ${doctorName}.`,
          timestamp: paymentTimestamp,
          icon: CreditCard,
        });
      }

      return activities;
    })
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() -
        new Date(a.timestamp).getTime(),
    )
    .slice(0, 5);
}

/**
 * Loads the logged-in patient's real appointment and payment data.
 * This function is called by the server-rendered patient overview page.
 */
export async function getPatientDashboard(): Promise<PatientDashboardState> {
  try {
    const result = await getMyAppointments();

    if (!result.success) {
      return {
        stats: createEmptyStats(),
        upcomingAppointments: [],
        recentActivity: [],
        isLoading: false,
        error:
          result.message ||
          "We couldn't load your dashboard data right now.",
      };
    }

    const appointments = result.appointments;
    const now = Date.now();

    const upcomingRecords = appointments
      .filter((appointment) => {
        const status = normalizeStatus(appointment.status);
        const endTimestamp = getSlotEndTimestamp(
          appointment.date,
          appointment.endTime,
        );

        return (
          status !== "cancelled" &&
          status !== "completed" &&
          Number.isFinite(endTimestamp) &&
          endTimestamp > now
        );
      })
      .sort(
        (a, b) =>
          getSlotStartTimestamp(a.date, a.startTime) -
          getSlotStartTimestamp(b.date, b.startTime),
      );

    const upcomingCount = upcomingRecords.length;

    const upcomingAppointments: PatientAppointment[] = upcomingRecords
      .slice(0, 4)
      .map((appointment) => {
        const startTimestamp = getSlotStartTimestamp(
          appointment.date,
          appointment.startTime,
        );

        return {
          id: appointment._id,
          doctorName: appointment.doctor?.name
            ? formatDoctorName(appointment.doctor.name)
            : "Doctor",
          specialization:
            appointment.doctor?.specialization ||
            "Medical Consultation",
          scheduledAt: Number.isFinite(startTimestamp)
            ? new Date(startTimestamp).toISOString()
            : `${appointment.date}T${appointment.startTime}:00`,
          mode: appointment.mode,
          status: normalizeStatus(appointment.status),
        };
      });

    const completedCount = appointments.filter(
      (appointment) =>
        normalizeStatus(appointment.status) === "completed",
    ).length;

    const paidAppointments = appointments.filter(
      (appointment) => appointment.paymentStatus === "Paid",
    );

    const totalSpent = paidAppointments.reduce((total, appointment) => {
      const amount = Number(
        appointment.paidAmount ?? appointment.fee ?? 0,
      );

      return total + (Number.isFinite(amount) ? amount : 0);
    }, 0);

    const stats: PatientDashboardState["stats"] = [
      {
        title: "Total Appointments",
        value: appointments.length.toLocaleString("en-BD"),
        description: "All your recorded bookings.",
        icon: CalendarDays,
        tone: "brand",
      },
      {
        title: "Upcoming",
        value: upcomingCount.toLocaleString("en-BD"),
        description: "Consultations scheduled ahead.",
        icon: Clock3,
        tone: "blue",
      },
      {
        title: "Completed",
        value: completedCount.toLocaleString("en-BD"),
        description: "Visits marked as completed.",
        icon: CheckCircle2,
        tone: "emerald",
      },
      {
        title: "Total Spent",
        value: formatCurrency(totalSpent),
        description: `Across ${paidAppointments.length} successful payment${
          paidAppointments.length === 1 ? "" : "s"
        }.`,
        icon: CreditCard,
        tone: "amber",
      },
    ];

    return {
      stats,
      upcomingAppointments,
      recentActivity: createRecentActivity(appointments),
      isLoading: false,
      error: null,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Patient Dashboard Error:", error);

    return {
      stats: createEmptyStats(),
      upcomingAppointments: [],
      recentActivity: [],
      isLoading: false,
      error: "We couldn't load your dashboard data right now.",
    };
  }
}
