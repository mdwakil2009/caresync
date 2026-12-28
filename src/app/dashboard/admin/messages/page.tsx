import type { Metadata } from "next";
import AdminMessagesContent from "@/components/dashboard/admin/AdminMessagesContent";

export const metadata: Metadata = {
  title: "Messages",
  description: "Review and manage customer support messages.",
};

export default function AdminMessagesPage() {
  return <AdminMessagesContent />;
}
