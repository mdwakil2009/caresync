import type { Metadata } from "next";

import type { OperatorPatient } from "@/types/dashboard/operator.types";
import type { DashboardColumn } from "@/components/dashboard/shared/DashboardDataTable";
import { DashboardPlaceholderTable } from "@/components/dashboard/shared/DashboardPlaceholder";

export const metadata: Metadata = {
  title: "My Patients",
  description: "Patients booked with you on CareSync.",
};

const columns: DashboardColumn<OperatorPatient>[] = [
  { key: "name", header: "Patient" },
  { key: "email", header: "Email" },
  { key: "lastVisitAt", header: "Last visit", className: "w-40" },
  { key: "nextAppointmentAt", header: "Next appointment", className: "w-44" },
];

export default function OperatorPatientsPage() {
  return (
    <DashboardPlaceholderTable<OperatorPatient>
      title="My Patients"
      description="Everyone who has booked or attended a consultation with you."
      columns={columns}
      emptyTitle="No patients yet"
      emptyDescription="Patients will be listed here after your first booking is confirmed."
    />
  );
}
