import type { Metadata } from "next";
import { Building2 } from "lucide-react";

import type { AdminDepartment } from "@/types/dashboard/admin.types";
import type { DashboardColumn } from "@/components/dashboard/shared/DashboardDataTable";
import { DashboardPlaceholderTable } from "@/components/dashboard/shared/DashboardPlaceholder";

export const metadata: Metadata = {
  title: "Departments",
  description: "Clinical departments on CareSync.",
};

const columns: DashboardColumn<AdminDepartment>[] = [
  { key: "name", header: "Department" },
  { key: "specialists", header: "Specialists", className: "w-32" },
  {
    key: "isActive",
    header: "Status",
    className: "w-32",
    cell: (row) => (row.isActive ? "Active" : "Inactive"),
  },
];

export default function AdminDepartmentsPage() {
  return (
    <DashboardPlaceholderTable<AdminDepartment>
      title="Departments"
      description="Organise specialists into clinical departments."
      columns={columns}
      emptyTitle="No departments yet"
      emptyDescription="Departments you create will be listed here with their specialist counts."
      actions={
        <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500">
          <Building2 className="size-3.5" />
          Directory
        </span>
      }
    />
  );
}
