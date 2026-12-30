const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type SupportTicketStatus = "New" | "In Progress" | "Resolved";

export type SupportTicket = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: SupportTicketStatus;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  updatedAt: string;
};

type CreateSupportTicketResponse = {
  success: boolean;
  message: string;
  ticket?: {
    _id: string;
    subject: string;
    status: string;
  };
};

export async function createSupportTicket(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<CreateSupportTicketResponse> {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/support`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const result = (await response.json()) as CreateSupportTicketResponse;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to submit your request.");
  }

  return result;
}
