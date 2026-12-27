
import type { Metadata } from "next";
import {
  TrendingUp,
  CalendarCheck,
  Wallet,
  ChartNoAxesCombined,
  Star,
  ArrowUpRight,
  Activity,
} from "lucide-react";

import { getOperatorAnalytics } from "@/lib/actions/dashboard/operator.action";

export const metadata: Metadata = {
  title: "Earnings & Analytics",
  description: "Your consultation earnings and performance.",
};

const monthNames = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

export default async function OperatorEarningsPage() {
  const result = await getOperatorAnalytics();
  const analytics = result.analytics;
  const monthlyData = analytics.monthlyAppointments || [];

  const maxAppointments = Math.max(
    ...monthlyData.map((item) => item.total),
    1,
  );

  const totalMonthlyAppointments = monthlyData.reduce(
    (total, item) => total + item.total,
    0,
  );

  const latestMonth = monthlyData[monthlyData.length - 1];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 pb-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#378A88]">
            <TrendingUp size={14} />
            PERFORMANCE OVERVIEW
          </div>

          <h1 className="text-xl font-bold tracking-tight text-[#193F5B] sm:text-2xl">
            Earnings & Analytics
          </h1>

          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            Monitor your revenue and consultation performance.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-[#DCECE8] bg-[#F4F9F7] px-3 py-1.5 text-xs font-medium text-[#0D6046]">
          <span className="size-1.5 rounded-full bg-[#378A88]" />
          Live Overview
        </div>
      </div>

      {!result.success && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
          {result.message || "Unable to load analytics data."}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-gray-200/80 bg-white p-4 transition-shadow hover:shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex size-9 items-center justify-center rounded-lg bg-[#E8F4F1] text-[#0D6046]">
              <Wallet size={19} />
            </div>
            <span className="text-[11px] font-medium text-gray-400">
              Total earnings
            </span>
          </div>

          <p className="mt-4 text-xs text-gray-500">Total Revenue</p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-[#193F5B]">
            {formatCurrency(analytics.totalRevenue)}
          </h2>
          <p className="mt-1 text-[11px] text-gray-400">
            From paid consultations
          </p>
        </div>

        <div className="rounded-xl border border-gray-200/80 bg-white p-4 transition-shadow hover:shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <CalendarCheck size={19} />
            </div>
            <span className="text-[11px] font-medium text-gray-400">
              All time
            </span>
          </div>

          <p className="mt-4 text-xs text-gray-500">
            Confirmed Appointments
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-[#193F5B]">
            {analytics.totalAppointments}
          </h2>
          <p className="mt-1 text-[11px] text-gray-400">
            Successfully confirmed bookings
          </p>
        </div>

        <div className="rounded-xl border border-gray-200/80 bg-white p-4 transition-shadow hover:shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex size-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Star size={19} />
            </div>
            <span className="text-[11px] font-medium text-gray-400">
              Patient feedback
            </span>
          </div>

          <p className="mt-4 text-xs text-gray-500">Average Rating</p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-[#193F5B]">
            Not available
          </h2>
          <p className="mt-1 text-[11px] text-gray-400">
            Pending review system integration
          </p>
        </div>
      </div>

      {/* Analytics */}
      <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
        {/* Appointment Chart */}
        <section className="rounded-xl border border-gray-200/80 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#193F5B]">
                Appointment Overview
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Monthly confirmed appointments
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
              <span className="size-2 rounded-full bg-[#378A88]" />
              Appointments
            </div>
          </div>

          {monthlyData.length > 0 ? (
            <>
              <div className="mt-6 flex h-44 items-end gap-2 border-b border-gray-100 pb-2 sm:gap-4">
                {monthlyData.map((item) => {
                  const height = Math.max(
                    (item.total / maxAppointments) * 100,
                    4,
                  );

                  return (
                    <div
                      key={`${item.year}-${item.month}`}
                      className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                    >
                      <span className="text-[10px] font-semibold text-[#193F5B]">
                        {item.total}
                      </span>

                      <div
                        className="flex w-full flex-1 items-end justify-center"
                      >
                        <div
                          className="w-full max-w-9 rounded-t-md bg-[#378A88] transition-all duration-300 group-hover:bg-[#0D6046]"
                          style={{ height: `${height}%` }}
                        />
                      </div>

                      <span className="text-[10px] text-gray-400">
                        {monthNames[item.month - 1]}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  Total appointments
                </span>
                <span className="text-sm font-bold text-[#193F5B]">
                  {totalMonthlyAppointments}
                </span>
              </div>
            </>
          ) : (
            <div className="flex min-h-44 flex-col items-center justify-center text-center">
              <div className="flex size-10 items-center justify-center rounded-full bg-[#F4F8F7] text-[#378A88]">
                <ChartNoAxesCombined size={20} />
              </div>
              <p className="mt-2 text-sm font-semibold text-[#193F5B]">
                No appointment activity yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-gray-400">
                Monthly appointment statistics will appear here when you
                receive confirmed bookings.
              </p>
            </div>
          )}
        </section>

        {/* Performance Summary */}
        <section className="rounded-xl border border-gray-200/80 bg-white p-4 sm:p-5">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-[#E8F4F1] text-[#0D6046]">
              <Activity size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#193F5B]">
                Performance Summary
              </h2>
              <p className="text-[11px] text-gray-400">
                Your practice at a glance
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-gray-500">
                Confirmed appointments
              </span>
              <span className="text-sm font-bold text-[#193F5B]">
                {analytics.totalAppointments}
              </span>
            </div>

            <div className="h-px bg-gray-100" />

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-gray-500">
                Monthly recorded bookings
              </span>
              <span className="text-sm font-bold text-[#193F5B]">
                {totalMonthlyAppointments}
              </span>
            </div>

            <div className="h-px bg-gray-100" />

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-gray-500">
                Latest recorded month
              </span>
              <span className="text-sm font-bold text-[#193F5B]">
                {latestMonth
                  ? `${monthNames[latestMonth.month - 1]} ${latestMonth.year}`
                  : "No data"}
              </span>
            </div>
          </div>

          <div className="mt-5 rounded-lg bg-[#F4F8F7] p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#193F5B]">
              <ArrowUpRight size={15} className="text-[#378A88]" />
              Grow your practice
            </div>
            <p className="mt-1.5 text-[11px] leading-5 text-gray-500">
              Keep providing quality consultations and track your practice
              performance here.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
