import type { Metadata } from "next";
import { BadgeCheck } from "lucide-react";

import type { AdminVerificationRequest } from "@/types/dashboard/admin.types";
import type { DashboardColumn } from "@/components/dashboard/shared/DashboardDataTable";
import { DashboardPlaceholderTable } from "@/components/dashboard/shared/DashboardPlaceholder";

export const metadata: Metadata = {
  title: "Doctor Verification",
  description: "Review doctor verification requests.",
};

const columns: DashboardColumn<AdminVerificationRequest>[] = [
  { key: "doctorName", header: "Doctor" },
  { key: "specialization", header: "Specialization" },
  { key: "bmdcNumber", header: "BMDC No.", className: "w-32" },
  { key: "submittedAt", header: "Submitted", className: "w-40" },
  { key: "status", header: "Status", className: "w-32" },
];

export default function AdminDoctorVerificationPage() {
  return (
    <DashboardPlaceholderTable<AdminVerificationRequest>
      title="Doctor Verification"
      description="Approve or reject submitted medical credentials."
      columns={columns}
      emptyTitle="No pending requests"
      emptyDescription="Verification submissions from doctors will appear here for review."
      actions={
        <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500">
          <BadgeCheck className="size-3.5" />
          Credential review
        </span>
      }
    />
  );
}
