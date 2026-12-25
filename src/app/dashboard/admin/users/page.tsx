import type { Metadata } from "next";
import { Users } from "lucide-react";

import type { AdminUserRecord } from "@/types/dashboard/admin.types";
import type { DashboardColumn } from "@/components/dashboard/shared/DashboardDataTable";
import { DashboardPlaceholderTable } from "@/components/dashboard/shared/DashboardPlaceholder";

export const metadata: Metadata = {
  title: "Manage Users",
  description: "Review and manage registered CareSync users.",
};

const columns: DashboardColumn<AdminUserRecord>[] = [
  { key: "name", header: "User" },
  { key: "email", header: "Email" },
  { key: "role", header: "Role", className: "w-32" },
  { key: "status", header: "Status", className: "w-32" },
  { key: "createdAt", header: "Joined", className: "w-36" },
];

export default function AdminUsersPage() {
  return (
    <DashboardPlaceholderTable<AdminUserRecord>
      title="Manage Users"
      description="Everyone registered on CareSync, with their role and account status."
      columns={columns}
      emptyTitle="No users yet"
      emptyDescription="Registered patients, operators and admins will appear here."
      actions={
        <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500">
          <Users className="size-3.5" />
          All users
        </span>
      }
    />
  );
}
