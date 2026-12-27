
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
} from "lucide-react";

import { getAllPaymentsForAdmin } from "@/lib/actions/dashboard/admin.action";
import type { AdminTransaction } from "@/types/dashboard/admin.types";

type PaymentFilter = "all" | "paid" | "unpaid";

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
      className: "bg-emerald-50 text-emerald-700",
      icon: CheckCircle2,
    };
  }

  if (normalizedStatus === "refunded") {
    return {
      label: "Refunded",
      className: "bg-rose-50 text-rose-700",
      icon: XCircle,
    };
  }

  if (normalizedStatus === "pending") {
    return {
      label: "Pending",
      className: "bg-amber-50 text-amber-700",
      icon: Clock3,
    };
  }

  return {
    label: status || "Unpaid",
    className: "bg-slate-100 text-slate-600",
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
    void fetchTransactions();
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
        transaction.patientName.toLowerCase().includes(query) ||
        transaction.bookingReference.toLowerCase().includes(query) ||
        (transaction.transactionId || "").toLowerCase().includes(query) ||
        (transaction.stripeSessionId || "").toLowerCase().includes(query);

      const status = transaction.paymentStatus.toLowerCase();

      const matchesFilter =
        filter === "all" ||
        (filter === "paid" && status === "paid") ||
        (filter === "unpaid" && status !== "paid");

      return matchesSearch && matchesFilter;
    });
  }, [transactions, search, filter]);

  const statCards = [
    {
      label: "Total Payments",
      value: stats.totalPayments.toLocaleString(),
      icon: CreditCard,
      description: "Payment records",
      iconClass: "bg-blue-50 text-blue-700",
    },
    {
      label: "Successful Payments",
      value: stats.successfulPayments.toLocaleString(),
      icon: CheckCircle2,
      description: "Successfully paid",
      iconClass: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Pending Payments",
      value: stats.pendingPayments.toLocaleString(),
      icon: Clock3,
      description: "Awaiting payment",
      iconClass: "bg-amber-50 text-amber-700",
    },
    {
      label: "Total Revenue",
      value: formatAmount(stats.totalRevenue, "BDT"),
      icon: Wallet,
      description: "From successful payments",
      iconClass: "bg-teal-50 text-[#378A88]",
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-6 pb-8">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#378A88]">
              <ShieldCheck className="size-4" />
              Finance Management
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#193F5B] sm:text-3xl">
              Transactions
            </h1>

            <p className="mt-1.5 text-sm text-slate-500">
              Monitor incoming payments and platform payment activity.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchTransactions(true)}
            disabled={loading || refreshing}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-[#193F5B] transition hover:border-[#378A88] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`size-4 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.06 }}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {stat.label}
                    </p>

                    <p className="mt-3 text-2xl font-bold tracking-tight text-[#193F5B]">
                      {stat.value}
                    </p>
                  </div>

                  <div
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${stat.iconClass}`}
                  >
                    <Icon className="size-5" />
                  </div>
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  {stat.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Incoming Payments */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex size-9 items-center justify-center rounded-lg bg-[#EAF5F3] text-[#378A88]">
                  <ArrowDownToLine className="size-4" />
                </div>

                <div>
                  <h2 className="font-semibold text-[#193F5B]">
                    Incoming Payments
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Actual payment records from the platform
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search payments..."
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#378A88] focus:ring-2 focus:ring-[#378A88]/10 sm:w-64"
                />
              </div>

              <select
                value={filter}
                onChange={(event) =>
                  setFilter(event.target.value as PaymentFilter)
                }
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-[#378A88]"
              >
                <option value="all">All Payments</option>
                <option value="paid">Paid</option>
                <option value="unpaid">Unpaid / Pending</option>
              </select>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="m-5 flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-rose-600" />

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-rose-700">
                  Unable to load transactions
                </p>
                <p className="mt-1 break-words text-xs text-rose-600">
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void fetchTransactions()}
                className="shrink-0 text-xs font-semibold text-rose-700 hover:underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="flex min-h-72 flex-col items-center justify-center gap-3">
              <LoaderCircle className="size-8 animate-spin text-[#378A88]" />
              <p className="text-sm text-slate-500">
                Loading payment transactions...
              </p>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <CreditCard className="size-6" />
              </div>

              <h3 className="mt-4 font-semibold text-[#193F5B]">
                {transactions.length === 0
                  ? "No transactions yet"
                  : "No matching transactions"}
              </h3>

              <p className="mt-1 max-w-sm text-sm text-slate-400">
                {transactions.length === 0
                  ? "Payment records will appear here when patients complete their payments."
                  : "Try changing your search or payment status filter."}
              </p>

              {(search || filter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setFilter("all");
                  }}
                  className="mt-4 text-sm font-semibold text-[#378A88] hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left">
                  <thead className="bg-slate-50">
                    <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-5 py-4">Patient</th>
                      <th className="px-5 py-4">Booking Reference</th>
                      <th className="px-5 py-4">Transaction ID</th>
                      <th className="px-5 py-4">Amount</th>
                      <th className="px-5 py-4">Payment Status</th>
                      <th className="px-5 py-4">Payment Date</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredTransactions.map((transaction) => {
                      const status = getPaymentStatus(
                        transaction.paymentStatus,
                      );
                      const StatusIcon = status.icon;

                      return (
                        <tr
                          key={transaction._id}
                          className="transition hover:bg-slate-50/70"
                        >
                          <td className="px-5 py-4">
                            <p className="font-semibold text-[#193F5B]">
                              {transaction.patientName || "Unknown Patient"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Appointment payment
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <span className="font-mono text-xs text-slate-600">
                              {transaction.bookingReference || "—"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className="block max-w-52 truncate font-mono text-xs text-slate-500"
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

                          <td className="px-5 py-4">
                            <span className="font-semibold text-[#193F5B]">
                              {formatAmount(
                                transaction.amount,
                                transaction.currency,
                              )}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}
                            >
                              <StatusIcon className="size-3.5" />
                              {status.label}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-500">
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

              <div className="flex flex-col gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Showing{" "}
                  <span className="font-semibold text-[#193F5B]">
                    {filteredTransactions.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-[#193F5B]">
                    {transactions.length}
                  </span>{" "}
                  payment records
                </p>

                <p className="text-xs text-slate-400">
                  Data fetched from the CareSync payment records.
                </p>
              </div>
            </>
          )}
        </section>

        {/* Payment Information */}
        <div className="flex items-start gap-3 rounded-xl border border-[#D9EAE7] bg-[#F3FAF8] p-4">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#378A88]" />

          <div>
            <p className="text-sm font-semibold text-[#193F5B]">
              Secure payment monitoring
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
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
