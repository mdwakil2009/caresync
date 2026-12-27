
import { authClient } from "@/lib/auth-client";
import type { AdminUserRecord } from "@/types/dashboard/admin.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type AdminManagedUser = AdminUserRecord & {
  image: string;
  doctorStatus: string | null;
};

type UserManagementFilters = {
  search?: string;
  role?: "" | "User" | "Operator" | "Admin";
  status?: "" | "active" | "suspended";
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

// Get all registered users
export async function getManagedUsers(
  filters: UserManagementFilters = {},
): Promise<AdminManagedUser[]> {
  const headers = await getAuthHeaders();

  const params = new URLSearchParams();

  if (filters.search) {
    params.set("search", filters.search);
  }

  if (filters.role) {
    params.set("role", filters.role);
  }

  if (filters.status) {
    params.set("status", filters.status);
  }

  const response = await fetch(
    `${API_URL}/api/users/admin/manage?${params.toString()}`,
    {
      method: "GET",
      headers,
      cache: "no-store",
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load users.");
  }

  return result.users as AdminManagedUser[];
}

// Change user role
export async function updateManagedUserRole(
  userId: string,
  role: "User" | "Operator" | "Admin",
) {
  const headers = await getAuthHeaders();

  const response = await fetch(
    `${API_URL}/api/users/${userId}/role`,
    {
      method: "PATCH",
      headers,
      body: JSON.stringify({ role }),
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update user role.");
  }

  return result.user;
}

// Suspend or reactivate user account
export async function updateManagedUserAccountStatus(
  userId: string,
  status: "active" | "suspended",
) {
  const headers = await getAuthHeaders();

  const response = await fetch(
    `${API_URL}/api/users/${userId}/status`,
    {
      method: "PATCH",
      headers,
      body: JSON.stringify({ accountStatus: status }),
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to update user account status.",
    );
  }

  return result.user;
}
