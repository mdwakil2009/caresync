


import type {
  SupportTicket,
  SupportTicketStatus,
} from "@/lib/actions/support.action";
import { authClient } from "../auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type TicketListResponse = {
  success: boolean;
  tickets: SupportTicket[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data?: T;
};

async function getAdminToken(): Promise<string> {
  const response = await authClient.token();
  const token = response.data?.token;

  if (!token) {
    throw new Error("Authentication required. Please sign in again.");
  }

  return token;
}

function getApiUrl() {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  return API_URL;
}

export async function getSupportTickets(params?: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}): Promise<TicketListResponse> {
  const token = await getAdminToken();
  const query = new URLSearchParams();

  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.status) query.set("status", params.status);
  if (params?.search) query.set("search", params.search);

  const response = await fetch(
    `${getApiUrl()}/api/support?${query.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  const result = (await response.json()) as TicketListResponse;

  if (!response.ok || !result.success) {
    throw new Error("Failed to load support messages.");
  }

  return result;
}

export async function updateSupportTicketStatus(
  id: string,
  status: SupportTicketStatus
): Promise<ApiResponse<null>> {
  const token = await getAdminToken();

  const response = await fetch(
    `${getApiUrl()}/api/support/${id}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    }
  );

  const result = (await response.json()) as ApiResponse<null>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update ticket.");
  }

  return result;
}
