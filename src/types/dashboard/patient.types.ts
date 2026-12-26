import type {
  DashboardActivityItem,
  DashboardStat,
} from "./shared.types";

export type PatientAppointmentStatus =
  | "pending"
  | "confirmed"
  | "in-progress"
  | "completed"
  | "cancelled";

export type PatientAppointmentMode = "online" | "in-person";

export type PatientAppointment = {
  id: string;
  doctorName: string;
  specialization: string;
  scheduledAt: string;
  mode: PatientAppointmentMode;
  status: PatientAppointmentStatus;
};

export type PatientPaymentStatus = "pending" | "paid" | "refunded";

export type PatientPayment = {
  id: string;
  reference: string;
  description: string;
  amount: number;
  currency: string;
  status: PatientPaymentStatus;
  createdAt: string;
};

export type PatientSavedSpecialist = {
  id: string;
  name: string;
  specialization: string;
  savedAt: string;
};

export type PatientDashboardState = {
  stats: DashboardStat[];
  upcomingAppointments: PatientAppointment[];
  recentActivity: DashboardActivityItem[];
  isLoading: boolean;
  error?: string | null;
};