import type { Metadata } from "next";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  Wallet,
} from "lucide-react";

import DashboardEmptyState from "@/components/dashboard/shared/DashboardEmptyState";
import DashboardPageHeader from "@/components/dashboard/shared/DashboardPageHeader";
import DashboardStatusBadge from "@/components/dashboard/shared/DashboardStatusBadge";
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
    paid: { label: "Paid", tone: "success" as const },
    refunded: { label: "Refunded", tone: "warning" as const },
    pending: { label: "Pending", tone: "neutral" as const },
  };

  const current = config[status];

  return (
    <DashboardStatusBadge tone={current.tone} dot>
      {current.label}
    </DashboardStatusBadge>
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
    <div className="cs-card group flex items-center gap-3.5 p-4 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#16303f]/5">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#eaf3f3] text-[#2c706e] ring-1 ring-[#2c706e]/10 transition-transform duration-300 ring-inset group-hover:scale-110 group-hover:-rotate-6">
        <Icon className="size-5" />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-[#6b838e]">{label}</p>
        <p className="mt-1 text-xl leading-none font-bold text-[#16303f] tabular-nums">
          {value}
        </p>
        <p className="mt-1.5 text-[11px] text-[#8aa0aa]">{description}</p>
      </div>
    </div>
  );
}

function PaymentTableRow({ payment }: { payment: PatientPayment }) {
  return (
    <tr className="group border-b border-[#eef4f4] transition-colors last:border-0 hover:bg-[#f7fbfb]">
      <td className="px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#e2ecec] bg-white text-[#5c7482] shadow-[0_4px_10px_-8px_rgba(25,63,91,0.4)] transition-colors group-hover:border-[#b9d8d6] group-hover:bg-[#eaf3f3] group-hover:text-[#2c706e]">
            <ReceiptText className="size-[18px]" />
          </div>

          <div className="min-w-0">
            <p className="max-w-[240px] truncate text-sm font-semibold text-[#16303f]">
              {payment.description}
            </p>
            <p className="mt-1 max-w-[240px] truncate font-mono text-[11px] text-[#8aa0aa]">
              Ref: {payment.reference}
            </p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4 text-[13px] whitespace-nowrap text-[#4e6773] sm:px-6">
        <div className="flex items-center gap-2">
          <CalendarDays className="size-3.5 text-[#8aa0aa]" />
          {formatDate(payment.createdAt)}
        </div>
      </td>

      <td className="px-5 py-4 text-right whitespace-nowrap sm:px-6">
        <span className="text-sm font-bold text-[#16303f] tabular-nums">
          {formatAmount(payment.amount, payment.currency)}
        </span>
      </td>

      <td className="px-5 py-4 text-right whitespace-nowrap sm:px-6 sm:text-left">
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

  const pendingCount = payments.filter((p) => p.status === "pending").length;
  const refundedCount = payments.filter((p) => p.status === "refunded").length;

  const latestPaid = paidPayments
    .map((payment) => payment.createdAt)
    .sort((a, b) => Date.parse(b) - Date.parse(a))[0];

  const paidRate = payments.length
    ? Math.round((paidPayments.length / payments.length) * 100)
    : 0;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-10">
      {/* Page Heading */}
      <DashboardPageHeader
        eyebrow="Patient Portal"
        title="Payment History"
        description="View and manage your consultation payment records."
        actions={
          <div className="flex w-fit items-center gap-2 rounded-full border border-[#e2ecec] bg-white px-3.5 py-2 shadow-[0_8px_20px_-16px_rgba(25,63,91,0.35)]">
            <span className="flex size-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <ShieldCheck className="size-3.5" />
            </span>
            <span className="text-xs font-semibold text-[#4e6773]">
              Secure payments
            </span>
          </div>
        }
      />

      {/* Payment Overview */}
      {result.success && (
        <section
          aria-label="Payment overview"
          className="grid gap-4 duration-700 animate-in fade-in slide-in-from-bottom-4 motion-reduce:animate-none lg:grid-cols-5"
        >
          {/* Total paid card */}
          <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#16303f] via-[#1d4a55] to-[#2c706e] p-6 text-white shadow-xl shadow-[#16303f]/15 lg:col-span-3">
            <div className="absolute -top-20 -right-12 -z-10 size-56 animate-pulse rounded-full bg-white/10 blur-2xl motion-reduce:animate-none" />
            <div className="absolute -right-10 -bottom-24 -z-10 size-52 rounded-full border-[28px] border-white/5" />

            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-white/70">
                  Total amount paid
                </p>
                <p className="mt-2 text-3xl font-bold tracking-tight break-all tabular-nums sm:text-4xl">
                  {formatAmount(totalSpent, currency)}
                </p>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
                <Wallet className="size-5" />
              </span>
            </div>

            <div className="mt-6">
              <div className="mb-2 flex justify-between text-[11px] text-white/70">
                <span>Successful transactions</span>
                <span className="tabular-nums">{paidRate}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-[#b9d8d6]"
                  style={{ width: `${paidRate}%` }}
                />
              </div>
              <p className="mt-3 text-[11px] text-white/60">
                Last payment: {latestPaid ? formatDate(latestPaid) : "—"}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-2">
            <OverviewItem
              label="Transactions"
              value={String(payments.length)}
              description="All records"
              icon={CreditCard}
            />
            <OverviewItem
              label="Successful"
              value={String(paidPayments.length)}
              description="Completed"
              icon={CheckCircle2}
            />
            <OverviewItem
              label="Pending"
              value={String(pendingCount)}
              description="Awaiting payment"
              icon={Clock3}
            />
            <OverviewItem
              label="Refunded"
              value={String(refundedCount)}
              description="Returned"
              icon={RotateCcw}
            />
          </div>
        </section>
      )}

      {/* Payment Table */}
      <section className="cs-card overflow-hidden delay-150 duration-700 fill-mode-both animate-in fade-in slide-in-from-bottom-4 motion-reduce:animate-none">
        <div className="flex flex-col justify-between gap-3 border-b border-[#eef4f4] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight text-[#16303f]">
              Transaction records
            </h2>
            <p className="mt-0.5 text-xs text-[#6b838e]">
              A complete overview of your payment activity.
            </p>
          </div>

          <DashboardStatusBadge tone="brand">
            {payments.length} records
          </DashboardStatusBadge>
        </div>

        {!result.success ? (
          <div className="p-5 sm:p-6">
            <DashboardEmptyState
              icon={CreditCard}
              title="Unable to load payment history"
              description={result.message || "Please try again later."}
            />
          </div>
        ) : payments.length === 0 ? (
          <div className="p-5 sm:p-6">
            <DashboardEmptyState
              icon={ReceiptText}
              title="No payment records found"
              description="Your consultation payments will appear here after completing your first payment."
            />
          </div>
        ) : (
          <>
          <ul className="divide-y divide-[#eef4f4] md:hidden">
            {payments.map((payment) => (
              <li key={payment.id} className="flex items-start gap-3 p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf3f3] text-[#2c706e]">
                  <ReceiptText className="size-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#16303f]">
                    {payment.description}
                  </p>
                  <p className="mt-1 font-mono text-[11px] break-all text-[#8aa0aa]">
                    Ref: {payment.reference}
                  </p>
                  <p className="mt-1 text-xs text-[#4e6773]">
                    {formatDate(payment.createdAt)}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <PaymentStatus status={payment.status} />
                    <span className="text-sm font-bold text-[#16303f] tabular-nums">
                      {formatAmount(payment.amount, payment.currency)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="cs-scroll hidden overflow-x-auto md:block">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#eaf1f1] bg-[#f6fafa]">
                  <th className="px-5 py-3.5 text-[11px] font-semibold tracking-[0.07em] text-[#647c87] uppercase sm:px-6">
                    Transaction
                  </th>
                  <th className="px-5 py-3.5 text-[11px] font-semibold tracking-[0.07em] text-[#647c87] uppercase sm:px-6">
                    Date
                  </th>
                  <th className="px-5 py-3.5 text-right text-[11px] font-semibold tracking-[0.07em] text-[#647c87] uppercase sm:px-6">
                    Amount
                  </th>
                  <th className="px-5 py-3.5 text-right text-[11px] font-semibold tracking-[0.07em] text-[#647c87] uppercase sm:px-6 sm:text-left">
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
          </>
        )}
      </section>

      {/* Security Information */}
      <div className="flex items-start gap-3.5 rounded-2xl border border-[#d6e8e6] bg-gradient-to-r from-[#eef7f6] to-[#f8fbfb] px-4 py-4 sm:px-5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#2c706e] shadow-sm ring-1 ring-[#2c706e]/10">
          <ShieldCheck className="size-4" />
        </span>
        <p className="pt-1 text-xs leading-5 text-[#527568]">
          Your payment records are securely associated with your CareSync
          account. Keep your transaction reference for future support.
        </p>
      </div>
    </div>
  );
}
