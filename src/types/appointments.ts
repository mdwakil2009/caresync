export type ConsultationMode = "online" | "in-person";

export type SlotState = "available" | "booked" | "unavailable";

export type AppointmentSlot = {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: ConsultationMode;
  status: string;
  reservationExpiresAt?: string | Date | null;
};

export type DoctorProfile = {
  id: string;
  userId?: string;
  user?: {
    id?: string;
    name?: string | null;
    email?: string;
    image?: string | null;
    role?: string;
    doctorStatus?: string | null;
  } | null;
  degree?: string;
  specialization?: string;
  bmdcNumber?: string;
  experience?: number;
  consultationFee?: number;
  clinicName?: string;
  clinicAddress?: string;
  bio?: string;
  languages?: string[] | string | null;
  status?: string;
  isVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type AppointmentDoctorSummary = {
  id: string;
  name: string;
  image: string | null;
  specialization: string;
  degree: string;
  experience: number | null;
  clinicName: string;
  clinicAddress: string;
};

export type AppointmentRecord = {
  _id: string;
  slotId: string | null;
  doctorId: string | null;
  patientId?: string | null;
  bookingReference: string | null;
  patientName: string;
  phone?: string;
  description?: string;
  medicalHistory?: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  paidAmount?: number | null;
  mode: ConsultationMode;
  status: "Pending" | "Confirmed" | "Cancelled" | string;
  paymentStatus: "Unpaid" | "Paid" | string;
  transactionId?: string | null;
  stripeSessionId?: string | null;
  paidAt?: string | Date | null;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
  doctor?: AppointmentDoctorSummary | null;
};

export type BookingViewer = {
  isAuthenticated: boolean;
  isPatient: boolean;
  defaultName: string;
  defaultPhone: string;
};

export type AppointmentActionResult = {
  success: boolean;
  code?: string;
  message?: string;
  appointment?: AppointmentRecord | null;
  doctor?: AppointmentDoctorSummary | null;
};
