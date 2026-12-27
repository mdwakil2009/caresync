
import { authClient } from "@/lib/auth-client";
import type { AdminDoctorVerificationResponse } from "@/types/dashboard/admin.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type AdminManagedDoctor = AdminDoctorVerificationResponse & {
  accountStatus: "active" | "suspended";
};

type DoctorManagementFilters = {
  search?: string;
  status?: "" | "pending" | "approved" | "rejected";
  accountStatus?: "" | "active" | "suspended";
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

export async function getManagedDoctors(
  filters: DoctorManagementFilters = {},
): Promise<AdminManagedDoctor[]> {
  const headers = await getAuthHeaders();

  const params = new URLSearchParams();

  if (filters.search) params.set("search", filters.search);
  if (filters.status) params.set("status", filters.status);
  if (filters.accountStatus) {
    params.set("accountStatus", filters.accountStatus);
  }

  const response = await fetch(
    `${API_URL}/api/doctors/admin/manage?${params.toString()}`,
    {
      method: "GET",
      headers,
      cache: "no-store",
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load doctors.");
  }

  return result.doctors as AdminManagedDoctor[];
}

export async function updateManagedDoctorVerification(
  doctorId: string,
  isVerified: boolean,
) {
  const headers = await getAuthHeaders();

  const response = await fetch(
    `${API_URL}/api/doctors/admin/${doctorId}/verification`,
    {
      method: "PATCH",
      headers,
      body: JSON.stringify({ isVerified }),
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to update doctor verification.",
    );
  }

  return result.doctor;
}

export async function updateManagedDoctorAccountStatus(
  userId: string,
  accountStatus: "active" | "suspended",
) {
  const headers = await getAuthHeaders();

  const response = await fetch(
    `${API_URL}/api/users/${userId}/status`,
    {
      method: "PATCH",
      headers,
      body: JSON.stringify({ accountStatus }),
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to update account status.",
    );
  }

  return result.user;
}
