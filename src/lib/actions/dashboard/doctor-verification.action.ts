
import { authClient } from "@/lib/auth-client";
import type { AdminDoctorVerificationResponse } from "@/types/dashboard/admin.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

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


export async function getDoctorVerifications(
  status: "pending" | "approved" | "rejected",
): Promise<AdminDoctorVerificationResponse[]> {
  const headers = await getAuthHeaders();

  const response = await fetch(
    `${API_URL}/api/doctors/admin?status=${status}`,
    {
      method: "GET",
      headers,
      cache: "no-store",
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to load doctor applications.",
    );
  }

  return result.doctors as AdminDoctorVerificationResponse[];
}


export async function getDoctorVerificationDetails(
  doctorId: string,
): Promise<AdminDoctorVerificationResponse> {
  const headers = await getAuthHeaders();

  const response = await fetch(
    `${API_URL}/api/doctors/${doctorId}`,
    {
      method: "GET",
      headers,
      cache: "no-store",
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to load doctor application.",
    );
  }

  return result.doctor as AdminDoctorVerificationResponse;
}

export async function updateDoctorVerification(
  doctorId: string,
  action: "approve" | "reject",
): Promise<AdminDoctorVerificationResponse> {
  const headers = await getAuthHeaders();

  const response = await fetch(
    `${API_URL}/api/doctors/${doctorId}/${action}`,
    {
      method: "PATCH",
      headers,
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || `Failed to ${action} doctor application.`,
    );
  }

  return result.doctor as AdminDoctorVerificationResponse;
}
