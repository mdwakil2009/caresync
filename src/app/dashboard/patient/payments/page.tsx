import type { Metadata } from "next";
import { CreditCard } from "lucide-react";

import type { PatientPayment } from "@/types/dashboard/patient.types";
import type { DashboardColumn } from "@/components/dashboard/shared/DashboardDataTable";
import { DashboardPlaceholderTable } from "@/components/dashboard/shared/DashboardPlaceholder";

export const metadata: Metadata = {
  title: "Payment History",
  description: "Your CareSync consultation payments and receipts.",
};

const columns: DashboardColumn<PatientPayment>[] = [
  { key: "reference", header: "Reference", className: "w-36" },
  { key: "description", header: "Description" },
  {
    key: "amount",
    header: "Amount",
    className: "w-28",
    cell: (row) => `${row.currency} ${row.amount.toFixed(2)}`,
  },
  { key: "status", header: "Status", className: "w-28" },
  { key: "createdAt", header: "Date", className: "w-36" },
];

export default function PatientPaymentsPage() {
  return (
    <DashboardPlaceholderTable<PatientPayment>
      title="Payment History"
      description="Receipts for every consultation you have paid for."
      columns={columns}
      emptyTitle="No payments yet"
      emptyDescription="Your consultation receipts will be listed here after your first payment."
      actions={
        <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500">
          <CreditCard className="size-3.5" />
          Secure payments by CareSync
        </span>
      }
    />
  );
}
