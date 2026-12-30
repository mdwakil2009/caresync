"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import {
  AlertCircle,
  ArrowDownToLine,
  CheckCircle2,
  Clock3,
  CreditCard,
  LoaderCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Wallet,
  XCircle,
  type LucideIcon,
} from "lucide-react";

import { getAllPaymentsForAdmin } from "@/lib/actions/dashboard/admin.action";
import type { AdminTransaction } from "@/types/dashboard/admin.types";

import DashboardEmptyState from "@/components/dashboard/shared/DashboardEmptyState";
import DashboardStatusBadge from "@/components/dashboard/shared/DashboardStatusBadge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

type PaymentFilter = "all" | "paid" | "pending" | "unpaid";

const filterOptions: { value: PaymentFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "unpaid", label: "All unpaid" },
];

const getInitials = (name?: string | null) =>
  name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "?";

const formatAmount = (amount: number, currency: string) => {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: currency || "BDT",
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (date: string | null) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
};

const getPaymentStatus = (status: string) => {
  const normalizedStatus = status.toLowerCase();

  if (normalizedStatus === "paid") {
    return {
      label: "Paid",
      tone: "success" as const,
      icon: CheckCircle2,
    };
  }

  if (normalizedStatus === "refunded") {
    return {
      label: "Refunded",
      tone: "rose" as const,
      icon: XCircle,
    };
  }

  if (normalizedStatus === "pending") {
    return {
      label: "Pending",
      tone: "warning" as const,
      icon: Clock3,
    };
  }

  return {
    label: status || "Unpaid",
    tone: "neutral" as const,
    icon: Clock3,
  };
};

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<PaymentFilter>("all");

  const fetchTransactions = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getAllPaymentsForAdmin();

      setTransactions(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load payment transactions.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchTransactions();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchTransactions]);

  const stats = useMemo(() => {
    const paidTransactions = transactions.filter(
      (item) => item.paymentStatus.toLowerCase() === "paid",
    );

    const pendingTransactions = transactions.filter(
      (item) => item.paymentStatus.toLowerCase() === "pending",
    );

    const totalRevenue = paidTransactions.reduce(
      (total, item) => total + item.amount,
      0,
    );

    return {
      totalPayments: transactions.length,
      successfulPayments: paidTransactions.length,
      pendingPayments: pendingTransactions.length,
      totalRevenue,
    };
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const matchesSearch =
        !query ||
        (transaction.patientName || "").toLowerCase().includes(query) ||
        (transaction.bookingReference || "").toLowerCase().includes(query) ||
        (transaction.transactionId || "").toLowerCase().includes(query) ||
        (transaction.stripeSessionId || "").toLowerCase().includes(query);

      const status = transaction.paymentStatus.toLowerCase();

      const matchesFilter =
        filter === "all" ||
        (filter === "paid" && status === "paid") ||
        (filter === "pending" && status === "pending") ||
        (filter === "unpaid" && status !== "paid");

      return matchesSearch && matchesFilter;
    });
  }, [transactions, search, filter]);

  const share = (count: number) =>
    stats.totalPayments ? (count / stats.totalPayments) * 100 : 0;

  const statCards: {
    label: string;
    value: string;
    icon: LucideIcon;
    color: string;
    bar: string;
    share: number;
    filter: PaymentFilter;
  }[] = [
    {
      label: "Total payments",
      value: stats.totalPayments.toLocaleString(),
      icon: CreditCard,
      color: "bg-sky-50 text-sky-700",
      bar: "bg-sky-500",
      share: share(stats.totalPayments),
      filter: "all",
    },
    {
      label: "Successful payments",
      value: stats.successfulPayments.toLocaleString(),
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-700",
      bar: "bg-emerald-500",
      share: share(stats.successfulPayments),
      filter: "paid",
    },
    {
      label: "Pending payments",
      value: stats.pendingPayments.toLocaleString(),
      icon: Clock3,
      color: "bg-amber-50 text-amber-700",
      bar: "bg-amber-500",
      share: share(stats.pendingPayments),
      filter: "pending",
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-6 pb-8">
        {/* Hero with revenue */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink via-ink to-brand p-5 text-white shadow-xl shadow-ink/15 sm:p-6"
        >
          <motion.div
            aria-hidden
            animate={{ x: [0, 30, 0], y: [0, 18, 0] }}
            transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-20 -right-12 size-60 rounded-full bg-white/10 blur-3xl"
          />
          <div className="pointer-events-none absolute right-24 -bottom-24 size-48 rounded-full border-[24px] border-white/5" />

          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.18em] text-line uppercase">
                Finance management
              </p>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight">
                Transactions
              </h1>
              <p className="mt-1 text-xs text-white/70">
                Monitor incoming payments and platform payment activity.
              </p>
            </div>

            <Button
              type="button"
              onClick={() => void fetchTransactions(true)}
              disabled={loading || refreshing}
              className="h-9 shrink-0 gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 text-white hover:bg-white/20"
            >
              <RefreshCw
                className={`size-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>

          <div className="relative mt-6 flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
              <Wallet className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-white/70">
                Total revenue from successful payments
              </p>
              {loading ? (
                <Skeleton className="mt-1 h-8 w-40 rounded-lg bg-white/20" />
              ) : (
                <p className="text-3xl font-bold tracking-tight break-all tabular-nums">
                  {formatAmount(stats.totalRevenue, "BDT")}
                </p>
              )}
            </div>
          </div>
        </motion.div>

        {/* Statistics (click a card to filter) */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {statCards.map(
            ({ label, value, icon: Icon, color, bar, share, filter: key }, index) => (
              <motion.button
                key={label}
                type="button"
                onClick={() => setFilter(key)}
                aria-pressed={filter === key}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                whileHover={{ y: -4 }}
                className={`cursor-pointer rounded-2xl border bg-white p-4 text-left shadow-sm transition-shadow hover:shadow-lg hover:shadow-ink/5 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none ${
                  filter === key
                    ? "border-brand ring-4 ring-brand/10"
                    : "border-line"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`flex size-9 items-center justify-center rounded-xl ${color}`}>
                    <Icon className="size-4" />
                  </span>
                  {loading ? (
                    <Skeleton className="h-7 w-10 rounded-lg" />
                  ) : (
                    <span className="text-2xl font-bold text-ink tabular-nums">
                      {value}
                    </span>
                  )}
                </div>
                <p className="mt-3 text-xs font-medium text-ink-muted">{label}</p>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-line/70">
                  <motion.div
                    className={`h-full rounded-full ${bar}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${loading ? 0 : share}%` }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                  />
                </div>
              </motion.button>
            ),
          )}
        </div>

        {/* Incoming Payments */}
        <section className="cs-card overflow-hidden rounded-2xl">
          <div className="flex flex-col gap-4 border-b border-line/70 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-3.5">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand ring-1 ring-brand/10 ring-inset">
                  <ArrowDownToLine className="size-5" />
                </div>

                <div>
                  <h2 className="text-[15px] font-semibold tracking-tight text-ink">
                    Incoming Payments
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Actual payment records from the platform
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search payments..."
                  className="h-10 w-full rounded-xl border border-line bg-white pl-9 pr-3 text-sm text-ink shadow-[0_1px_2px_rgba(22,48,63,0.03)] outline-none transition placeholder:text-ink-muted/70 hover:border-brand/40 focus:border-brand focus:ring-[3px] focus:ring-brand/20 sm:w-64"
                />
              </div>

              <div
                role="group"
                aria-label="Filter by payment status"
                className="flex flex-wrap gap-1 rounded-xl bg-surface p-1"
              >
                {filterOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFilter(option.value)}
                    aria-pressed={filter === option.value}
                    className={`relative cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      filter === option.value
                        ? "text-ink"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {filter === option.value && (
                      <motion.span
                        layoutId="payment-filter"
                        className="absolute inset-0 rounded-lg bg-white shadow-sm"
                      />
                    )}
                    <span className="relative">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="m-5 flex items-start gap-3 rounded-2xl border border-red-200/70 bg-red-50 p-4 sm:m-6">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-600" />

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-red-700">
                  Unable to load transactions
                </p>
                <p className="mt-1 break-words text-xs text-red-600">
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void fetchTransactions()}
                className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-100"
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div>
              <div className="flex items-center justify-center gap-2 border-b border-line/70 bg-surface/60 px-5 py-3.5 text-xs font-medium text-ink-muted">
                <LoaderCircle className="size-4 animate-spin text-brand" />
                Loading payment transactions...
              </div>

              <div className="space-y-3 p-5">
                {Array.from({ length: 5 }).map((_, row) => (
                  <div
                    key={row}
                    className="grid grid-cols-2 items-center gap-4 rounded-2xl border border-line/70 bg-white p-4 md:grid-cols-6"
                  >
                    {Array.from({ length: 6 }).map((__, cell) => (
                      <Skeleton
                        key={cell}
                        className="h-4 rounded-lg"
                        style={{ width: cell === 0 ? "70%" : "55%" }}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : error && transactions.length === 0 ? null : filteredTransactions.length === 0 ? (
            <div className="p-5 sm:p-6">
              <DashboardEmptyState
                icon={CreditCard}
                title={
                  transactions.length === 0
                    ? "No transactions yet"
                    : "No matching transactions"
                }
                description={
                  transactions.length === 0
                    ? "Payment records will appear here when patients complete their payments."
                    : "Try changing your search or payment status filter."
                }
                action={
                  search || filter !== "all" ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setFilter("all");
                      }}
                      className="text-sm font-semibold text-brand transition hover:text-ink hover:underline"
                    >
                      Clear filters
                    </button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <>
              <ul className="divide-y divide-line/70 md:hidden">
                {filteredTransactions.map((transaction) => {
                  const status = getPaymentStatus(transaction.paymentStatus);

                  return (
                    <li key={transaction._id} className="space-y-2.5 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-ink">
                            {transaction.patientName || "Unknown Patient"}
                          </p>
                          <p className="font-mono text-xs break-all text-ink-muted">
                            {transaction.bookingReference || "—"}
                          </p>
                        </div>
                        <DashboardStatusBadge tone={status.tone} icon={status.icon}>
                          {status.label}
                        </DashboardStatusBadge>
                      </div>
                      <p className="font-mono text-[11px] break-all text-ink-muted">
                        {transaction.transactionId || transaction.stripeSessionId || "—"}
                      </p>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-ink-soft">
                          {formatDate(transaction.paidAt || transaction.createdAt)}
                        </span>
                        <span className="text-sm font-bold text-ink tabular-nums">
                          {formatAmount(transaction.amount, transaction.currency)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="cs-scroll hidden overflow-x-auto md:block">
                <table className="w-full min-w-[1050px] border-collapse text-left">
                  <thead className="border-b border-surface bg-surface/60">
                    <tr className="text-[11px] font-semibold uppercase tracking-[0.07em] text-ink-muted">
                      <th className="px-5 py-3.5 sm:px-6">Patient</th>
                      <th className="px-5 py-3.5 sm:px-6">Booking Reference</th>
                      <th className="px-5 py-3.5 sm:px-6">Transaction ID</th>
                      <th className="px-5 py-3.5 sm:px-6">Amount</th>
                      <th className="px-5 py-3.5 sm:px-6">Payment Status</th>
                      <th className="px-5 py-3.5 sm:px-6">Payment Date</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-line/70">
                    {filteredTransactions.map((transaction) => {
                      const status = getPaymentStatus(
                        transaction.paymentStatus,
                      );

                      return (
                        <tr
                          key={transaction._id}
                          className="transition-colors hover:bg-surface/50"
                        >
                          <td className="px-5 py-3 sm:px-6">
                            <div className="flex items-center gap-2.5">
                              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand">
                                {getInitials(transaction.patientName)}
                              </span>
                              <div>
                                <p className="text-[13px] font-semibold text-ink">
                                  {transaction.patientName || "Unknown Patient"}
                                </p>
                                <p className="text-xs text-ink-muted">
                                  Appointment payment
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-3 sm:px-6">
                            <span className="font-mono text-xs text-ink-soft">
                              {transaction.bookingReference || "—"}
                            </span>
                          </td>

                          <td className="px-5 py-3 sm:px-6">
                            <span
                              className="block max-w-52 truncate font-mono text-xs text-ink-muted"
                              title={
                                transaction.transactionId ||
                                transaction.stripeSessionId ||
                                ""
                              }
                            >
                              {transaction.transactionId ||
                                transaction.stripeSessionId ||
                                "—"}
                            </span>
                          </td>

                          <td className="px-5 py-3 sm:px-6">
                            <span className="text-sm font-semibold text-ink tabular-nums">
                              {formatAmount(
                                transaction.amount,
                                transaction.currency,
                              )}
                            </span>
                          </td>

                          <td className="px-5 py-4 sm:px-6">
                            <DashboardStatusBadge
                              tone={status.tone}
                              icon={status.icon}
                            >
                              {status.label}
                            </DashboardStatusBadge>
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-[13px] text-ink-soft sm:px-6">
                            {formatDate(
                              transaction.paidAt || transaction.createdAt,
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col gap-2 border-t border-line/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <p className="text-xs text-ink-muted">
                  Showing{" "}
                  <span className="font-semibold text-ink tabular-nums">
                    {filteredTransactions.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-ink tabular-nums">
                    {transactions.length}
                  </span>{" "}
                  payment records
                </p>

                <p className="text-xs text-ink-muted">
                  Data fetched from the CareSync payment records.
                </p>
              </div>
            </>
          )}
        </section>

        {/* Payment Information */}
        <div className="flex items-start gap-3.5 rounded-2xl border border-line bg-gradient-to-r from-surface/60 to-brand-soft p-4 sm:p-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand shadow-sm ring-1 ring-brand/10">
            <ShieldCheck className="size-4" />
          </span>

          <div>
            <p className="text-[13px] font-semibold text-ink">
              Secure payment monitoring
            </p>
            <p className="mt-1 text-xs leading-5 text-ink-soft">
              This page displays payment information retrieved from the
              platform database. Refund and payout records are not displayed
              because separate refund and payout records are not currently
              available through the backend API.
            </p>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
