
import type {
  DashboardActivityItem,
  DashboardStat,
} from "./shared.types";

export type AdminDoctorStatus = "pending" | "approved" | "rejected";

export type AdminUserStatus = "active" | "suspended";

/** Shape of a doctor verification request once the review flow lands. */
export type AdminVerificationRequest = {
  id: string;
  doctorName: string;
  specialization: string;
  bmdcNumber: string;
  submittedAt: string;
  status: AdminDoctorStatus;
};

/** Shape of a registered platform user once user management lands. */
export type AdminUserRecord = {
  id: string;
  name: string;
  email: string;
  role: "User" | "Operator" | "Admin";
  status: AdminUserStatus;
  createdAt: string;
};

/** Shape of a doctor profile once doctor management is connected. */
export type AdminDoctorRecord = {
  id: string;
  name: string;
  email: string;
  specialization: string;
  bmdcNumber: string;
  status: AdminDoctorStatus;
  createdAt: string;
};

/** Shape of a platform appointment once appointment data is connected. */
export type AdminAppointmentRecord = {
  id: string;
  patientName: string;
  doctorName: string;
  scheduledAt: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
};

/** Shape of a platform payment transaction from the backend. */
export type AdminTransaction = {
  _id: string;
  appointmentId: string;
  bookingReference: string;
  patientName: string;
  doctorId: string | null;
  amount: number;
  currency: string;
  paymentStatus: string;
  transactionId: string | null;
  stripeSessionId: string | null;
  paidAt: string | null;
  createdAt: string | null;
};

/** Shape of a clinical department once departments are managed. */
export type AdminDepartment = {
  id: string;
  name: string;
  specialists: number;
  isActive: boolean;
};

/**
 * State consumed by the admin overview page.
 * Arrays stay empty until the real data layer is connected — no mock data.
 */
export type AdminDashboardState = {
  stats: DashboardStat[];
  pendingVerifications: AdminVerificationRequest[];
  recentAppointments: AdminAppointmentRecord[];
  recentActivity: DashboardActivityItem[];
  isLoading: boolean;
};

export type AdminDoctorVerificationResponse = {
  id: string;
  userId: string;
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
    role: "User" | "Operator" | "Admin";
    doctorStatus: string | null;
  } | null;
  degree: string;
  specialization: string;
  bmdcNumber: string;
  experience: number;
  consultationFee: number;
  clinicName: string;
  clinicAddress: string;
  bio: string;
  status: "pending" | "approved" | "rejected";
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
};
