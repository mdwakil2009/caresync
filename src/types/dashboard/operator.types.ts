
import type {
  DashboardActivityItem,
  DashboardStat,
} from "./shared.types";

export type OperatorSlotStatus = "available" | "booked" | "blocked";

export type OperatorAppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

/** Shape of a schedule slot once slot management is implemented. */
export type OperatorScheduleSlot = {
  id: string;
  startsAt: string;
  endsAt: string;
  status: OperatorSlotStatus;
};

/** Shape of a patient record in the operator queue. */
export type OperatorPatient = {
  id: string;
  name: string;
  email: string;
  lastVisitAt: string | null;
  nextAppointmentAt: string | null;
};

/** Shape of a prescription once prescribing is implemented. */
export type OperatorPrescription = {
  id: string;
  patientName: string;
  issuedAt: string;
  status: "draft" | "issued";
};

/** Shape of the earnings summary once revenue tracking lands. */
export type OperatorEarningsSummary = {
  period: string;
  total: number;
  currency: string;
  appointments: number;
};

/**
 * State consumed by the operator overview page.
 * Arrays stay empty until the real data layer is connected — no mock data.
 */
export type OperatorDashboardState = {
  stats: DashboardStat[];
  todaySchedule: OperatorScheduleSlot[];
  upcomingPatients: OperatorPatient[];
  recentActivity: DashboardActivityItem[];
  isLoading: boolean;
};


