import type { Metadata } from "next";
import { Receipt } from "lucide-react";

import type { AdminTransaction } from "@/types/dashboard/admin.types";
import type { DashboardColumn } from "@/components/dashboard/shared/DashboardDataTable";
import { DashboardPlaceholderTable } from "@/components/dashboard/shared/DashboardPlaceholder";

export const metadata: Metadata = {
  title: "Transactions",
  description: "Payment transactions across the platform.",
};

const columns: DashboardColumn<AdminTransaction>[] = [
  { key: "reference", header: "Reference", className: "w-40" },
  {
    key: "amount",
    header: "Amount",
    className: "w-32",
    cell: (row) => `${row.currency} ${row.amount.toFixed(2)}`,
  },
  { key: "method", header: "Method", className: "w-32" },
  { key: "status", header: "Status", className: "w-32" },
  { key: "createdAt", header: "Date", className: "w-40" },
];

export default function AdminTransactionsPage() {
  return (
    <DashboardPlaceholderTable<AdminTransaction>
      title="Transactions"
      description="Incoming payments, refunds and payout records."
      columns={columns}
      emptyTitle="No transactions"
      emptyDescription="Payment records will appear here once checkout is connected."
      actions={
        <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500">
          <Receipt className="size-3.5" />
          All payments
        </span>
      }
    />
  );
}
