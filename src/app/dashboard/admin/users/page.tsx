
import type { Metadata } from "next";
import UsersContent from "./users-content";

export const metadata: Metadata = {
  title: "Manage Users",
  description: "Review and manage registered CareSync users.",
};

export default function AdminUsersPage() {
  return <UsersContent />;
}
