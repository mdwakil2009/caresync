export type AIChatRole = "user" | "assistant";

export type AIChatMessage = {
  role: AIChatRole;
  content: string;
};

type AIChatApiResponse = {
  success?: boolean;
  reply?: string;
  message?: string;
  error?: string;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const MAX_CONTEXT_MESSAGES = 12;
const MAX_MESSAGE_LENGTH = 2000;

/**
 * Sends the visible conversation to the existing CareSync backend AI endpoint.
 * Both the global chatbot and the full-page AI Assistant use this helper so
 * there is only one AI integration and no API key ever reaches the browser.
 */
export async function requestAIChatReply(
  messages: AIChatMessage[]
): Promise<string> {
  const baseUrl = API_URL?.replace(/\/+$/, "");

  if (!baseUrl) {
    throw new Error(
      "Backend API URL is missing. Please configure NEXT_PUBLIC_API_URL."
    );
  }

  const conversation = messages
    .slice(-MAX_CONTEXT_MESSAGES)
    .map((message) => ({
      role: message.role,
      content: message.content.trim().slice(0, MAX_MESSAGE_LENGTH),
    }))
    .filter((message) => message.content.length > 0);

  if (
    conversation.length === 0 ||
    conversation[conversation.length - 1].role !== "user"
  ) {
    throw new Error("Please enter a valid message.");
  }

  let response: Response;

  try {
    response = await fetch(`${baseUrl}/api/ai/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: conversation,
      }),
    });
  } catch {
    throw new Error(
      "Unable to reach CareSync AI. Please check your connection and try again."
    );
  }

  let data: AIChatApiResponse | null = null;

  try {
    data = (await response.json()) as AIChatApiResponse;
  } catch {
    data = null;
  }

  if (
    !response.ok ||
    !data?.success ||
    typeof data.reply !== "string" ||
    !data.reply.trim()
  ) {
    throw new Error(
      data?.message ||
        data?.error ||
        "Unable to get an AI response. Please try again."
    );
  }

  return data.reply.trim();
}
