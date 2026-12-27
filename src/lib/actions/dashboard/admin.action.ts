
import { authClient } from "@/lib/auth-client";
import type { AdminTransaction } from "@/types/dashboard/admin.types";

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
