
"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";

import type {
  AppointmentActionResult,
  AppointmentDoctorSummary,
  AppointmentRecord,
} from "@/types/appointments";
import { PatientPayment } from "@/types/dashboard/patient.types";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export type DoctorFilters = {
  search?: string;
  specialization?: string;
  minFee?: number;
  maxFee?: number;
  location?: string;
  sortBy?: string;
  sortOrder?: string;
  page?: number;
  limit?: number;
};

// Get All Approved Doctors
export async function getDoctors(filters: DoctorFilters = {}) {
  try {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.set(key, String(value));
      }
    });

    const response = await fetch(
      `${BASE_URL}/api/doctors?${params.toString()}`,
      {
        method: "GET",
        cache: "no-store",
      },
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to fetch doctors");
    }

    return {
      success: true,
      doctors: data.doctors || [],
      count: data.count || 0,
      totalPages: data.totalPages || 0,
      currentPage: data.currentPage || 1,
      limit: data.limit || 9,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Get Doctors Error:", error);

    return {
      success: false,
      doctors: [],
      count: 0,
      totalPages: 0,
      currentPage: 1,
      limit: 9,
      message: "Failed to fetch doctors.",
    };
  }
}

// Get Own Doctor Slots
export async function getOwnDoctorSlots() {
  try {
    const tokenData = await auth.api.getToken({
      headers: await headers(),
    });

    if (!tokenData?.token) {
      throw new Error("Authentication token not found. Please login again.");
    }

    const response = await fetch(`${BASE_URL}/api/slots`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${tokenData.token}`,
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to fetch slots");
    }

    return {
      success: true,
      slots: data.slots || [],
      count: data.count || 0,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Get Own Doctor Slots Error:", error);

    return {
      success: false,
      slots: [],
      count: 0,
      message: "Failed to fetch slots.",
    };
  }
}

// Create Doctor Slot
export async function createDoctorSlot(input: {
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: "online" | "in-person";
}) {
  try {
    const tokenData = await auth.api.getToken({
      headers: await headers(),
    });

    if (!tokenData?.token) {
      throw new Error("Authentication token not found. Please login again.");
    }

    const response = await fetch(`${BASE_URL}/api/slots`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenData.token}`,
      },
      body: JSON.stringify(input),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to create slot.");
    }

    return {
      success: true,
      message: data.message || "Slot created successfully.",
      slot: data.slot,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Create Doctor Slot Error:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create slot.",
    };
  }
}

// Update Doctor Slot
export async function updateDoctorSlot(
  slotId: string,
  input: {
    date: string;
    startTime: string;
    endTime: string;
    fee: number;
    mode: "online" | "in-person";
  },
) {
  try {
    const tokenData = await auth.api.getToken({
      headers: await headers(),
    });

    if (!tokenData?.token) {
      throw new Error("Authentication token not found. Please login again.");
    }

    const response = await fetch(`${BASE_URL}/api/slots/${slotId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenData.token}`,
      },
      body: JSON.stringify(input),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to update slot.");
    }

    return {
      success: true,
      message: data.message || "Slot updated successfully.",
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Update Doctor Slot Error:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update slot.",
    };
  }
}

// Delete Doctor Slot
export async function deleteDoctorSlot(slotId: string) {
  try {
    const tokenData = await auth.api.getToken({
      headers: await headers(),
    });

    if (!tokenData?.token) {
      throw new Error("Authentication token not found. Please login again.");
    }

    const response = await fetch(`${BASE_URL}/api/slots/${slotId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${tokenData.token}`,
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to delete slot.");
    }

    return {
      success: true,
      message: data.message || "Slot deleted successfully.",
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Delete Doctor Slot Error:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to delete slot.",
    };
  }
}

// Get Approved Doctor Details
export async function getDoctorById(doctorId: string) {
  try {
    const response = await fetch(
      `${BASE_URL}/api/doctors/details/${doctorId}`,
      {
        method: "GET",
        cache: "no-store",
      },
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to fetch doctor details.");
    }

    return {
      success: true,
      doctor: data.doctor,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Get Doctor Details Error:", error);

    return {
      success: false,
      doctor: null,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch doctor details.",
    };
  }
}

// Get Available Slots by Doctor ID
export async function getDoctorAvailableSlots(doctorId: string) {
  try {
    const response = await fetch(
      `${BASE_URL}/api/slots/doctor/${doctorId}`,
      {
        method: "GET",
        cache: "no-store",
      },
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to fetch doctor slots.");
    }

    return {
      success: true,
      slots: data.slots || [],
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Get Doctor Available Slots Error:", error);

    return {
      success: false,
      slots: [],
      message: "Failed to fetch doctor available slots.",
    };
  }
}

// Create Patient Appointment
type PatientAppointmentInput = {
  slotId: string;
  patientName: string;
  phone: string;
  description: string;
  medicalHistory?: string;
};

export async function createPatientAppointment(
  input: PatientAppointmentInput,
) {
  try {
    const tokenData = await auth.api.getToken({
      headers: await headers(),
    });

    if (!tokenData?.token) {
      throw new Error("Authentication token not found. Please login again.");
    }

    const response = await fetch(`${BASE_URL}/api/appointments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenData.token}`,
      },
      body: JSON.stringify(input),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to book appointment.");
    }

    return {
      success: true,
      message: data.message || "Appointment booked successfully.",
      appointment: data.data,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Create Patient Appointment Error:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to book appointment.",
    };
  }
}

// Get Slot Details by ID
export async function getSlotById(slotId: string) {
  try {
    const response = await fetch(`${BASE_URL}/api/slots/${slotId}`, {
      method: "GET",
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to fetch slot.");
    }

    return {
      success: true,
      slot: data.slot,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Get Slot Details Error:", error);

    return {
      success: false,
      slot: null,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch slot.",
    };
  }
}

// Create Stripe Checkout Session
export async function createStripeCheckout(appointmentId: string) {
  try {
    const tokenData = await auth.api.getToken({
      headers: await headers(),
    });

    if (!tokenData?.token) {
      throw new Error("Authentication token not found. Please login again.");
    }

    const response = await fetch(`${BASE_URL}/api/appointments/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenData.token}`,
      },
      body: JSON.stringify({ appointmentId }),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to create checkout session.");
    }

    return {
      success: true,
      checkoutUrl: data.checkoutUrl,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Create Stripe Checkout Error:", error);

    return {
      success: false,
      checkoutUrl: null,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create checkout session.",
    };
  }
}

async function readJsonSafely<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

type CheckoutAppointmentResult = {
  success: boolean;
  code?: string;
  message?: string;
  verified?: boolean;
  appointment?: AppointmentRecord | null;
  doctor?: AppointmentDoctorSummary | null;
};

type ApiPayload = {
  success?: boolean;
  code?: string;
  message?: string;
  checkoutUrl?: string;
  appointment?: AppointmentRecord | null;
  doctor?: AppointmentDoctorSummary | null;
  verified?: boolean;
  data?:
    | AppointmentRecord
    | AppointmentRecord[]
    | { _id?: string }
    | null;
};

// Create a Pending appointment and start Stripe Checkout in one flow.
// If checkout cannot be started, the freshly created appointment is cancelled
// so the slot reservation is released immediately.
export async function createAppointmentCheckout(
  input: PatientAppointmentInput,
): Promise<{
  success: boolean;
  checkoutUrl?: string;
  code?: string;
  message?: string;
}> {
  let appointmentId: string | null = null;

  try {
    const requestHeaders = await headers();
    const session = await auth.api
      .getSession({ headers: requestHeaders })
      .catch(() => null);

    if (!session?.user) {
      return {
        success: false,
        code: "UNAUTHORIZED",
        message: "Please sign in as a patient to continue.",
      };
    }

    const tokenData = await auth.api.getToken({
      headers: requestHeaders,
    });

    if (!tokenData?.token) {
      return {
        success: false,
        code: "UNAUTHORIZED",
        message: "Please sign in as a patient to continue.",
      };
    }

    const authHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenData.token}`,
    };

    const appointmentResponse = await fetch(`${BASE_URL}/api/appointments`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify(input),
      cache: "no-store",
    });

    const appointmentData = await readJsonSafely<ApiPayload>(
      appointmentResponse,
    );
    const createdAppointment = appointmentData?.data;

    if (
      !appointmentResponse.ok ||
      !appointmentData?.success ||
      !createdAppointment ||
      Array.isArray(createdAppointment) ||
      !("_id" in createdAppointment) ||
      !createdAppointment._id
    ) {
      return {
        success: false,
        code:
          appointmentData?.code ||
          (appointmentResponse.status === 401 ||
          appointmentResponse.status === 403
            ? "UNAUTHORIZED"
            : "APPOINTMENT_FAILED"),
        message:
          appointmentData?.message ||
          "We couldn't reserve this appointment slot. Please try again.",
      };
    }

    appointmentId = String(createdAppointment._id);

    const checkoutResponse = await fetch(
      `${BASE_URL}/api/appointments/checkout`,
      {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ appointmentId }),
        cache: "no-store",
      },
    );

    const checkoutData = await readJsonSafely<ApiPayload>(checkoutResponse);

    if (
      checkoutResponse.ok &&
      checkoutData?.success &&
      typeof checkoutData.checkoutUrl === "string" &&
      checkoutData.checkoutUrl
    ) {
      return {
        success: true,
        checkoutUrl: checkoutData.checkoutUrl,
      };
    }

    // The appointment was created but payment could not be started. Release
    // the reservation; the cancel endpoint is idempotent and fails safe.
    try {
      await fetch(`${BASE_URL}/api/appointments/cancel`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ appointmentId }),
        cache: "no-store",
      });
    } catch (cleanupError) {
      console.error("Checkout cleanup error:", cleanupError);
    }

    return {
      success: false,
      code: checkoutData?.code || "CHECKOUT_FAILED",
      message:
        checkoutData?.message ||
        "We couldn't start secure payment. Please try again.",
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Create Appointment Checkout Error:", error);

    if (appointmentId) {
      try {
        const tokenData = await auth.api.getToken({
          headers: await headers(),
        });

        if (tokenData?.token) {
          await fetch(`${BASE_URL}/api/appointments/cancel`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${tokenData.token}`,
            },
            body: JSON.stringify({ appointmentId }),
            cache: "no-store",
          });
        }
      } catch (cleanupError) {
        console.error("Checkout error cleanup failed:", cleanupError);
      }
    }

    return {
      success: false,
      code: "ERROR",
      message:
        "We couldn't start secure payment right now. Please try again.",
    };
  }
}

// Verify a Stripe Checkout Session through the backend for the success page.
export async function getCheckoutAppointment(
  sessionId: string,
): Promise<CheckoutAppointmentResult> {
  try {
    const requestHeaders = await headers();
    const session = await auth.api
      .getSession({ headers: requestHeaders })
      .catch(() => null);

    if (!session?.user) {
      return {
        success: false,
        code: "UNAUTHORIZED",
        message:
          "Please sign in with the patient account used for booking to verify this payment.",
      };
    }

    const tokenData = await auth.api.getToken({
      headers: requestHeaders,
    });

    if (!tokenData?.token) {
      return {
        success: false,
        code: "UNAUTHORIZED",
        message:
          "Please sign in with the patient account used for booking to verify this payment.",
      };
    }

    const response = await fetch(
      `${BASE_URL}/api/appointments/checkout-session/${encodeURIComponent(sessionId)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${tokenData.token}`,
        },
        cache: "no-store",
      },
    );

    const data = await readJsonSafely<ApiPayload>(response);

    if (response.ok && data?.success && data.appointment) {
      return {
        success: true,
        code: "OK",
        verified: Boolean(data.verified),
        appointment: data.appointment,
        doctor: data.doctor ?? data.appointment.doctor ?? null,
      };
    }

    if (response.status === 401 || response.status === 403) {
      return {
        success: false,
        code: "UNAUTHORIZED",
        message:
          "Please sign in with the patient account used for booking to verify this payment.",
      };
    }

    return {
      success: false,
      code: data?.code || "NOT_FOUND",
      message:
        data?.message ||
        "We couldn't find a booking linked to this payment reference.",
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Get Checkout Appointment Error:", error);

    return {
      success: false,
      code: "ERROR",
      message:
        "We couldn't verify your payment status right now. Please try again.",
    };
  }
}

// Cancel a Pending appointment (used by the payment cancel page).
// Returns structured states instead of throwing so the UI can distinguish
// "cancelled", "already paid", "not found" and transient failures.
export async function cancelPatientAppointment(
  appointmentId: string,
): Promise<AppointmentActionResult> {
  try {
    const requestHeaders = await headers();
    const session = await auth.api
      .getSession({ headers: requestHeaders })
      .catch(() => null);

    if (!session?.user) {
      return {
        success: false,
        code: "UNAUTHORIZED",
        message:
          "Please sign in with the patient account used for booking to manage this appointment.",
      };
    }

    const tokenData = await auth.api.getToken({
      headers: requestHeaders,
    });

    if (!tokenData?.token) {
      return {
        success: false,
        code: "UNAUTHORIZED",
        message:
          "Please sign in with the patient account used for booking to manage this appointment.",
      };
    }

    const response = await fetch(`${BASE_URL}/api/appointments/cancel`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenData.token}`,
      },
      body: JSON.stringify({ appointmentId }),
      cache: "no-store",
    });

    const data = await readJsonSafely<ApiPayload>(response);

    if (response.ok && data?.success) {
      return {
        success: true,
        code: data.code || "CANCELLED",
        message:
          data.message ||
          "Payment was not completed. Your appointment has been cancelled and the slot has been released.",
        appointment: data.appointment ?? null,
        doctor: data.doctor ?? data.appointment?.doctor ?? null,
      };
    }

    if (response.status === 401 || response.status === 403) {
      return {
        success: false,
        code: "UNAUTHORIZED",
        message:
          "Please sign in with the patient account used for booking to manage this appointment.",
      };
    }

    return {
      success: false,
      code: data?.code || "ERROR",
      message: data?.message || "Failed to cancel appointment.",
      appointment: data?.appointment ?? null,
      doctor: data?.doctor ?? data?.appointment?.doctor ?? null,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Cancel Patient Appointment Error:", error);

    return {
      success: false,
      code: "ERROR",
      message: "Failed to cancel appointment. Please try again.",
    };
  }
}

// Get the logged-in patient's appointments with doctor summaries.
export async function getMyAppointments(): Promise<{
  success: boolean;
  appointments: AppointmentRecord[];
  message?: string;
}> {
  try {
    const tokenData = await auth.api.getToken({
      headers: await headers(),
    });

    if (!tokenData?.token) {
      return {
        success: false,
        appointments: [],
        message: "Please sign in as a patient to view your appointments.",
      };
    }

    const response = await fetch(`${BASE_URL}/api/appointments/my`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${tokenData.token}`,
      },
      cache: "no-store",
    });

    const data = await readJsonSafely<ApiPayload>(response);

    if (response.ok && data?.success && Array.isArray(data.data)) {
      return {
        success: true,
        appointments: data.data,
      };
    }

    return {
      success: false,
      appointments: [],
      message:
        data?.message || "We couldn't load your appointments right now.",
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Get My Appointments Error:", error);

    return {
      success: false,
      appointments: [],
      message: "We couldn't load your appointments right now.",
    };
  }
}
// G
 // Get the logged-in patient's payment history from appointments.
export async function getMyPaymentHistory(): Promise<{
  success: boolean;
  payments: PatientPayment[];
  message?: string;
}> {
  try {
    const tokenData = await auth.api.getToken({
      headers: await headers(),
    });

    if (!tokenData?.token) {
      return {
        success: false,
        payments: [],
        message: "Please sign in as a patient to view your payments.",
      };
    }

    const response = await fetch(`${BASE_URL}/api/appointments/my`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${tokenData.token}`,
      },
      cache: "no-store",
    });

    const data = await readJsonSafely<ApiPayload>(response);

    if (response.ok && data?.success && Array.isArray(data.data)) {
      const appointments = data.data as AppointmentRecord[];

      const payments: PatientPayment[] = appointments
        .filter((appointment) => appointment.paymentStatus === "Paid")
        .map((appointment) => ({
          id: appointment._id,
          reference:
            appointment.bookingReference || appointment._id,
          description: appointment.doctor?.name
            ? `Consultation with ${appointment.doctor.name}`
            : "Consultation payment",
          amount: appointment.paidAmount ?? appointment.fee,
          currency: "BDT",
          status: "paid",
          createdAt: String(
            appointment.paidAt ||
              appointment.createdAt ||
              appointment.date,
          ),
        }));

      return {
        success: true,
        payments,
      };
    }

    return {
      success: false,
      payments: [],
      message: data?.message || "We couldn't load your payment history.",
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Get My Payment History Error:", error);

    return {
      success: false,
      payments: [],
      message: "We couldn't load your payment history.",
    };
  }
}
// Get logged-in doctor's patients
export async function getMyPatients() {
  try {
    const tokenData = await auth.api.getToken({
      headers: await headers(),
    });

    if (!tokenData?.token) {
      throw new Error("Authentication token not found. Please login again.");
    }

    const response = await fetch(
      `${BASE_URL}/api/appointments/my-patients`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${tokenData.token}`,
        },
        cache: "no-store",
      },
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to fetch patients.");
    }

    return {
      success: true,
      patients: data.data || [],
      count: data.data?.length || 0,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Get My Patients Error:", error);

    return {
      success: false,
      patients: [],
      count: 0,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch patients.",
    };
  }
}
// Operator: mark a confirmed appointment as completed
export async function markAppointmentCompleted(appointmentId: string) {
  try {
    const tokenData = await auth.api.getToken({
      headers: await headers(),
    });

    if (!tokenData?.token) {
      return {
        success: false,
        message: "Authentication token not found. Please login again.",
      };
    }

    const response = await fetch(
      `${BASE_URL}/api/appointments/${encodeURIComponent(appointmentId)}/complete`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${tokenData.token}`,
        },
        cache: "no-store",
      },
    );

    const data = await readJsonSafely<{ success?: boolean; message?: string }>(
      response,
    );

    if (!response.ok || !data?.success) {
      return {
        success: false,
        message: data?.message || "Failed to complete appointment.",
      };
    }

    return {
      success: true,
      message: data.message || "Appointment marked as completed.",
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Mark Appointment Completed Error:", error);

    return {
      success: false,
      message: "Failed to complete appointment. Please try again.",
    };
  }
}

// Get logged-in doctor's earnings and analytics
export async function getOperatorAnalytics() {
  try {
    const tokenData = await auth.api.getToken({
      headers: await headers(),
    });

    if (!tokenData?.token) {
      throw new Error("Authentication token not found. Please login again.");
    }

    const response = await fetch(
      `${BASE_URL}/api/appointments/analytics/operator`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${tokenData.token}`,
        },
        cache: "no-store",
      },
    );

    const data = await readJsonSafely<{
      success: boolean;
      message?: string;
      data?: {
        totalAppointments: number;
        completedAppointments?: number;
        totalRevenue: number;
        monthlyAppointments: {
          year: number;
          month: number;
          total: number;
        }[];
      };
    }>(response);

    if (!response.ok || !data?.success) {
      throw new Error(data?.message || "Failed to fetch operator analytics.");
    }

    return {
      success: true,
      analytics: data.data || {
        totalAppointments: 0,
        completedAppointments: 0,
        totalRevenue: 0,
        monthlyAppointments: [],
      },
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Get Operator Analytics Error:", error);

    return {
      success: false,
      analytics: {
        totalAppointments: 0,
        completedAppointments: 0,
        totalRevenue: 0,
        monthlyAppointments: [],
      },
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch operator analytics.",
    };
  }
}