import type { Metadata } from "next";
import AdminMessagesContent from "@/components/dashboard/admin/AdminMessagesContent";

export const metadata: Metadata = {
  title: "Messages",
  description: "Review and manage customer support messages.",
};

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ ticket?: string | string[] }>;
}) {
  const params = await searchParams;
  const ticketParam = Array.isArray(params.ticket)
    ? params.ticket[0]
    : params.ticket;
  const initialTicketId = ticketParam?.trim() || null;

  return (
    <AdminMessagesContent
      key={initialTicketId ?? "inbox"}
      initialTicketId={initialTicketId}
    />
  );
}
