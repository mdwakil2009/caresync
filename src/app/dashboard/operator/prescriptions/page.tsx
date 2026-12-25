import type { Metadata } from "next";

import type { OperatorPrescription } from "@/types/dashboard/operator.types";
import type { DashboardColumn } from "@/components/dashboard/shared/DashboardDataTable";
import { DashboardPlaceholderTable } from "@/components/dashboard/shared/DashboardPlaceholder";

export const metadata: Metadata = {
  title: "Prescriptions",
  description: "Prescriptions you have issued on CareSync.",
};

const columns: DashboardColumn<OperatorPrescription>[] = [
  { key: "patientName", header: "Patient" },
  { key: "issuedAt", header: "Issued", className: "w-40" },
  { key: "status", header: "Status", className: "w-28" },
];

export default function OperatorPrescriptionsPage() {
  return (
    <DashboardPlaceholderTable<OperatorPrescription>
      title="Prescriptions"
      description="Draft and issued prescriptions for your patients."
      columns={columns}
      emptyTitle="No prescriptions"
      emptyDescription="Prescriptions you create will appear here with their issue date and status."
    />
  );
}
