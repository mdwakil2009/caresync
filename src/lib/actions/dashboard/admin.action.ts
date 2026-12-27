
import { authClient } from "@/lib/auth-client";
import type { AdminDepartment, AdminTransaction } from "@/types/dashboard/admin.types";

export type AdminAnalyticsData = {
  totalUsers: number;
  pendingVerifications: number;
  activeAppointments: number;
  totalRevenue: number;
  topSpecialties: {
    specialization: string;
    totalDoctors: number;
  }[];
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getAdminAnalytics(): Promise<AdminAnalyticsData> {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/analytics/admin`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${data.token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load admin analytics.");
  }

  return result.data as AdminAnalyticsData;
}

export async function getAllPaymentsForAdmin(): Promise<AdminTransaction[]> {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/appointments/admin/payments` ,{
    method: "GET",
    headers: {
      Authorization: `Bearer ${data.token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load payment transactions.");
  }

  return result.data as AdminTransaction[];
}
export type CreateDepartmentInput = {
  name: string;
  description: string;
};

export type UpdateDepartmentInput = {
  name?: string;
  description?: string;
};

// Get all departments
export async function getAllDepartmentsForAdmin(): Promise<
  AdminDepartment[]
> {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/departments`, {
    method: "GET",
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load departments.");
  }

  return result.departments as AdminDepartment[];
}

// Create department
export async function createDepartmentForAdmin(
  input: CreateDepartmentInput,
): Promise<void> {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/departments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${data.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to create department.");
  }
}

// Update department
export async function updateDepartmentForAdmin(
  id: string,
  input: UpdateDepartmentInput,
): Promise<void> {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/departments/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${data.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update department.");
  }
}

// Activate / Deactivate department
export async function updateDepartmentStatusForAdmin(
  id: string,
  isActive: boolean,
): Promise<void> {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(
    `${API_URL}/api/departments/${id}/status`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${data.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ isActive }),
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update department status.");
  }
}

// Delete department
export async function deleteDepartmentForAdmin(
  id: string,
): Promise<void> {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new Error("Unable to retrieve authentication token.");
  }

  const response = await fetch(`${API_URL}/api/departments/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${data.token}`,
      "Content-Type": "application/json",
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to delete department.");
  }
}