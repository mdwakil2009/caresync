import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";

import type { AdminAppointmentRecord } from "@/types/dashboard/admin.types";
import type { DashboardColumn } from "@/components/dashboard/shared/DashboardDataTable";
import { DashboardPlaceholderTable } from "@/components/dashboard/shared/DashboardPlaceholder";

export const metadata: Metadata = {
  title: "Appointments",
  description: "Platform-wide appointment records.",
};

const columns: DashboardColumn<AdminAppointmentRecord>[] = [
  { key: "patientName", header: "Patient" },
  { key: "doctorName", header: "Doctor" },
  { key: "scheduledAt", header: "Scheduled", className: "w-44" },
  { key: "status", header: "Status", className: "w-32" },
];

export default function AdminAppointmentsPage() {
  return (
    <DashboardPlaceholderTable<AdminAppointmentRecord>
      title="Appointments"
      description="Every booking made across the CareSync platform."
      columns={columns}
      emptyTitle="No appointments yet"
      emptyDescription="Platform bookings will be listed here once patients start scheduling."
      actions={
        <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500">
          <CalendarDays className="size-3.5" />
          All bookings
        </span>
      }
    />
  );
}
