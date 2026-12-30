import type {
  SupportTicket,
  SupportTicketStatus,
} from "@/lib/actions/support.action";
import { authClient } from "../auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type SupportTicketStatusCounts = {
  New: number;
  "In Progress": number;
  Resolved: number;
  unread: number;
  total: number;
};

export type TicketListResponse = {
  success: boolean;
  tickets: SupportTicket[];
  statusCounts: SupportTicketStatusCounts;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type TicketResponse = {
  success: boolean;
  message?: string;
  ticket: SupportTicket | null;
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

async function parseTicketResponse(
  response: Response,
  fallbackMessage: string,
): Promise<TicketResponse> {
  let result: TicketResponse;

  try {
    result = (await response.json()) as TicketResponse;
  } catch {
    throw new Error(fallbackMessage);
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || fallbackMessage);
  }

  return result;
}

export async function getSupportTickets(params?: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  unread?: boolean;
}): Promise<TicketListResponse> {
  const token = await getAdminToken();
  const query = new URLSearchParams();

  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.status) query.set("status", params.status);
  if (params?.search) query.set("search", params.search.trim());
  if (params?.unread) query.set("unread", "true");

  let response: Response;

  try {
    response = await fetch(
      `${getApiUrl()}/api/support?${query.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      },
    );
  } catch {
    throw new Error("Unable to reach the CareSync server. Please try again.");
  }

  let result: TicketListResponse;

  try {
    result = (await response.json()) as TicketListResponse;
  } catch {
    throw new Error("Failed to load support messages.");
  }

  if (!response.ok || !result.success) {
    throw new Error("Failed to load support messages.");
  }

  return result;
}

export async function getSupportTicketById(
  id: string,
): Promise<SupportTicket> {
  const token = await getAdminToken();

  let response: Response;

  try {
    response = await fetch(`${getApiUrl()}/api/support/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
  } catch {
    throw new Error("Unable to reach the CareSync server. Please try again.");
  }

  const result = await parseTicketResponse(
    response,
    "Failed to load message details.",
  );

  if (!result.ticket) {
    throw new Error("Support ticket not found.");
  }

  return result.ticket;
}

export async function updateSupportTicketReadState(
  id: string,
  read = true,
): Promise<SupportTicket> {
  const token = await getAdminToken();

  let response: Response;

  try {
    response = await fetch(`${getApiUrl()}/api/support/${id}/read`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ read }),
    });
  } catch {
    throw new Error("Unable to reach the CareSync server. Please try again.");
  }

  const result = await parseTicketResponse(
    response,
    "Failed to update read state.",
  );

  if (!result.ticket) {
    throw new Error("Support ticket not found.");
  }

  return result.ticket;
}

export async function updateSupportTicketStatus(
  id: string,
  status: SupportTicketStatus,
): Promise<SupportTicket | null> {
  const token = await getAdminToken();

  let response: Response;

  try {
    response = await fetch(`${getApiUrl()}/api/support/${id}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
  } catch {
    throw new Error("Unable to reach the CareSync server. Please try again.");
  }

  const result = await parseTicketResponse(
    response,
    "Failed to update ticket.",
  );

  return result.ticket;
}
