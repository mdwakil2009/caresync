
import type { Metadata } from "next";
import {
  CalendarDays,
  CheckCircle2,
  CreditCard,
  ReceiptText,
  ShieldCheck,
  Wallet,
} from "lucide-react";

import { getMyPaymentHistory } from "@/lib/actions/dashboard/operator.action";
import type { PatientPayment } from "@/types/dashboard/patient.types";

export const metadata: Metadata = {
  title: "Payment History",
  description: "Your CareSync consultation payments and receipts.",
};

function formatAmount(amount: number, currency: string) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function PaymentStatus({ status }: { status: PatientPayment["status"] }) {
  const config = {
    paid: {
      label: "Paid",
      className: "bg-emerald-50 text-emerald-700",
      dot: "bg-emerald-500",
    },
    refunded: {
      label: "Refunded",
      className: "bg-amber-50 text-amber-700",
      dot: "bg-amber-500",
    },
    pending: {
      label: "Pending",
      className: "bg-slate-100 text-slate-600",
      dot: "bg-slate-400",
    },
  };

  const current = config[status];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold ${current.className}`}
    >
      <span className={`size-1.5 rounded-full ${current.dot}`} />
      {current.label}
    </span>
  );
}

function OverviewItem({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string;
  value: string;
  description: string;
  icon: typeof Wallet;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0 sm:border-b-0 sm:border-r sm:pb-0 sm:last:border-r-0">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-600">
        <Icon className="size-[18px]" />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-1 truncate text-xl font-bold tracking-tight text-slate-900">
          {value}
        </p>
        <p className="mt-1 text-xs text-slate-400">{description}</p>
      </div>
    </div>
  );
}

function PaymentTableRow({ payment }: { payment: PatientPayment }) {
  return (
    <tr className="group border-b border-slate-100 transition-colors last:border-0 hover:bg-slate-50/70">
      <td className="px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors group-hover:border-teal-200 group-hover:text-teal-700">
            <ReceiptText className="size-[18px]" />
          </div>

          <div className="min-w-0">
            <p className="max-w-[220px] truncate text-sm font-semibold text-slate-800">
              {payment.description}
            </p>
            <p className="mt-1 max-w-[220px] truncate text-xs text-slate-400">
              Ref: {payment.reference}
            </p>
          </div>
        </div>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <CalendarDays className="size-3.5 text-slate-400" />
          {formatDate(payment.createdAt)}
        </div>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-right">
        <span className="text-sm font-bold text-slate-900">
          {formatAmount(payment.amount, payment.currency)}
        </span>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-right sm:text-left">
        <PaymentStatus status={payment.status} />
      </td>
    </tr>
  );
}

export default async function PatientPaymentsPage() {
  const result = await getMyPaymentHistory();
  const payments = result.payments ?? [];

  const paidPayments = payments.filter(
    (payment) => payment.status === "paid",
  );

  const totalSpent = paidPayments.reduce(
    (total, payment) => total + payment.amount,
    0,
  );

  const currency = payments[0]?.currency || "BDT";

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-10">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Payment History
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            View and manage your consultation payment records.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
          <ShieldCheck className="size-4 text-emerald-600" />
          <span className="text-xs font-medium text-slate-600">
            Secure payments
          </span>
        </div>
      </div>

      {/* Payment Overview */}
      <section className="grid grid-cols-1 gap-5 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-3 sm:gap-0 sm:p-6">
        <OverviewItem
          label="Total amount paid"
          value={formatAmount(totalSpent, currency)}
          description="Successfully paid amount"
          icon={Wallet}
        />

        <OverviewItem
          label="Total transactions"
          value={String(payments.length)}
          description="All payment records"
          icon={CreditCard}
        />

        <OverviewItem
          label="Successful payments"
          value={String(paidPayments.length)}
          description="Completed transactions"
          icon={CheckCircle2}
        />
      </section>

      {/* Payment Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Transaction records
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              A complete overview of your payment activity.
            </p>
          </div>

          <span className="w-fit rounded-md bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-500">
            {payments.length} records
          </span>
        </div>

        {!result.success ? (
          <div className="px-5 py-16 text-center">
            <CreditCard className="mx-auto size-9 text-slate-300" />
            <h3 className="mt-4 text-sm font-semibold text-slate-800">
              Unable to load payment history
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {result.message || "Please try again later."}
            </p>
          </div>
        ) : payments.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
              <ReceiptText className="size-6" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-800">
              No payment records found
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
              Your consultation payments will appear here after completing
              your first payment.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80">
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sm:px-6">
                    Transaction
                  </th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Date
                  </th>
                  <th className="px-5 py-3.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Amount
                  </th>
                  <th className="px-5 py-3.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500 sm:text-left">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {payments.map((payment) => (
                  <PaymentTableRow key={payment.id} payment={payment} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Security Information */}
      <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3.5">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-700" />
        <p className="text-xs leading-5 text-slate-500">
          Your payment records are securely associated with your CareSync
          account. Keep your transaction reference for future support.
        </p>
      </div>
    </div>
  );
}
  