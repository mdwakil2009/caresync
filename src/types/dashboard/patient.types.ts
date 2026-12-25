
import type {
  DashboardActivityItem,
  DashboardStat,
} from "./shared.types";

export type PatientAppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export type PatientAppointmentMode = "online" | "in-person";

/** Shape of a patient appointment once booking functionality lands. */
export type PatientAppointment = {
  id: string;
  doctorName: string;
  specialization: string;
  scheduledAt: string;
  mode: PatientAppointmentMode;
  status: PatientAppointmentStatus;
};

export type PatientPaymentStatus = "pending" | "paid" | "refunded";

/** Shape of a payment record once payment history is wired up. */
export type PatientPayment = {
  id: string;
  reference: string;
  description: string;
  amount: number;
  currency: string;
  status: PatientPaymentStatus;
  createdAt: string;
};

/** Shape of a saved specialist once the wishlist is implemented. */
export type PatientSavedSpecialist = {
  id: string;
  name: string;
  specialization: string;
  savedAt: string;
};

/**
 * State consumed by the patient overview page.
 * Arrays stay empty until the real data layer is connected — no mock data.
 */
export type PatientDashboardState = {
  stats: DashboardStat[];
  upcomingAppointments: PatientAppointment[];
  recentActivity: DashboardActivityItem[];
  isLoading: boolean;
};
