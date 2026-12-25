import type { Metadata } from "next";
import { Stethoscope } from "lucide-react";

import type { AdminDoctorRecord } from "@/types/dashboard/admin.types";
import type { DashboardColumn } from "@/components/dashboard/shared/DashboardDataTable";
import { DashboardPlaceholderTable } from "@/components/dashboard/shared/DashboardPlaceholder";

export const metadata: Metadata = {
  title: "Manage Doctors",
  description: "Review and manage doctor profiles on CareSync.",
};

const columns: DashboardColumn<AdminDoctorRecord>[] = [
  { key: "name", header: "Doctor" },
  { key: "specialization", header: "Specialization" },
  { key: "bmdcNumber", header: "BMDC No." },
  { key: "status", header: "Status", className: "w-32" },
  { key: "createdAt", header: "Joined", className: "w-36" },
];

export default function AdminDoctorsPage() {
  return (
    <DashboardPlaceholderTable<AdminDoctorRecord>
      title="Manage Doctors"
      description="Doctor profiles, specializations and verification status in one place."
      columns={columns}
      emptyTitle="No doctors yet"
      emptyDescription="Registered doctors will be listed here once their profiles sync from the platform."
      actions={
        <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500">
          <Stethoscope className="size-3.5" />
          All doctors
        </span>
      }
    />
  );
}
