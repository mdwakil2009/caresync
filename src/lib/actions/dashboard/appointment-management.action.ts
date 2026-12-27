
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export type PaymentStatus =
  | "Paid"
  | "Unpaid"
  | "Pending"
  | "Failed"
  | "Refunded";

export type AdminAppointmentRecord = {
  _id: string;
  bookingReference: string;
  patientName: string;
  patientEmail?: string;
  patientPhone?: string;
  doctorName: string;
  doctorEmail?: string;
  department?: string;
  scheduledAt: string | null;
  startTime?: string | null;
  endTime?: string | null;
  consultationMode?: string;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  amount: number;
  transactionId: string | null;
  stripeSessionId?: string | null;
  paidAt?: string | null;
  createdAt: string | null;
};

export type AdminPaymentRecord = {
  _id: string;
  appointmentId: string;
  bookingReference: string;
  patientName: string;
  doctorId?: string;
  amount: number;
  currency: string;
  paymentStatus: PaymentStatus;
  transactionId: string | null;
  stripeSessionId?: string | null;
  paidAt: string | null;
  createdAt: string | null;
};

type AppointmentFilters = {
  search?: string;
  status?: string;
  paymentStatus?: string;
};

type AppointmentApiRecord = {
  _id: string;
  bookingReference?: string;
  patientName?: string;
  patientEmail?: string;
  patientPhone?: string;
  doctorName?: string;
  doctorEmail?: string;
  department?: string;
  scheduledAt?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  consultationMode?: string;
  status?: AppointmentStatus;
  paymentStatus?: PaymentStatus;
  fee?: number;
  paidAmount?: number;
  transactionId?: string | null;
  stripeSessionId?: string | null;
  paidAt?: string | null;
  createdAt?: string | null;
};

type PaymentApiRecord = {
  _id: string;
  appointmentId: string;
  bookingReference?: string;
  patientName?: string;
  doctorId?: string;
  amount: number;
  currency?: string;
  paymentStatus: PaymentStatus;
  transactionId?: string | null;
  stripeSessionId?: string | null;
  paidAt?: string | null;
  createdAt?: string | null;
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

const getAuthHeaders = async () => {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  return {
    Authorization: `Bearer ${data.token}`,
    "Content-Type": "application/json",
  };
};

const getApiData = async <T,>(endpoint: string): Promise<T> => {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    headers,
    cache: "no-store",
  });

  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load data.");
  }

  return result.data;
};

// Get all platform appointments
export async function getAdminAppointments(
  filters: AppointmentFilters = {},
): Promise<AdminAppointmentRecord[]> {
  const params = new URLSearchParams();

  if (filters.search) {
    params.set("search", filters.search);
  }

  if (filters.status) {
    params.set("status", filters.status);
  }

  if (filters.paymentStatus) {
    params.set("paymentStatus", filters.paymentStatus);
  }

  const query = params.toString();

  const endpoint = `/api/appointments/admin/all${query ? `?${query}` : ""}`;

  const appointments =
    await getApiData<AppointmentApiRecord[]>(endpoint);

  return (appointments || []).map((appointment) => ({
    _id: appointment._id,
    bookingReference: appointment.bookingReference || "",
    patientName: appointment.patientName || "",
    patientEmail: appointment.patientEmail,
    patientPhone: appointment.patientPhone,
    doctorName: appointment.doctorName || "",
    doctorEmail: appointment.doctorEmail,
    department: appointment.department,
    scheduledAt: appointment.scheduledAt || null,
    startTime: appointment.startTime || null,
    endTime: appointment.endTime || null,
    consultationMode: appointment.consultationMode,
    status: appointment.status || "Pending",
    paymentStatus: appointment.paymentStatus || "Unpaid",
    amount:
      appointment.paidAmount ??
      appointment.fee ??
      0,
    transactionId: appointment.transactionId || null,
    stripeSessionId: appointment.stripeSessionId || null,
    paidAt: appointment.paidAt || null,
    createdAt: appointment.createdAt || null,
  }));
}

// Get all platform payment transactions
export async function getAdminPaymentTransactions(): Promise<
  AdminPaymentRecord[]
> {
  const payments = await getApiData<PaymentApiRecord[]>(
    "/api/appointments/admin/payments",
  );

  return (payments || []).map((payment) => ({
    _id: payment._id,
    appointmentId: payment.appointmentId,
    bookingReference: payment.bookingReference || "",
    patientName: payment.patientName || "",
    doctorId: payment.doctorId,
    amount: payment.amount ?? 0,
    currency: payment.currency || "BDT",
    paymentStatus: payment.paymentStatus || "Unpaid",
    transactionId: payment.transactionId || null,
    stripeSessionId: payment.stripeSessionId || null,
    paidAt: payment.paidAt || null,
    createdAt: payment.createdAt || null,
  }));
}
