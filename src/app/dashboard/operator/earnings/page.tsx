
import type { Metadata } from "next";
import {
  CalendarCheck,
  Wallet,
  ChartNoAxesCombined,
  Star,
  ArrowUpRight,
  Activity,
} from "lucide-react";

import DashboardPageHeader from "@/components/dashboard/shared/DashboardPageHeader";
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
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-6">
      {/* Header */}
      <DashboardPageHeader
        eyebrow="Operator Console"
        title="Earnings & Analytics"
        description="Monitor your revenue and consultation performance."
        actions={
          <div className="flex items-center gap-2 rounded-full border border-[#e2ecec] bg-white px-3.5 py-2 text-xs font-semibold text-[#4e6773] shadow-[0_8px_20px_-16px_rgba(25,63,91,0.35)]">
            <span className="size-1.5 rounded-full bg-[#2c706e]" />
            Live Overview
          </div>
        }
      />

      {!result.success && (
        <div className="rounded-2xl border border-red-200/80 bg-red-50/80 px-4 py-3 text-[13px] text-red-700">
          {result.message || "Unable to load analytics data."}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="group relative overflow-hidden rounded-2xl border border-[#e2ecec] bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#b9d8d6]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-[#eaf3f3] text-[#2c706e] ring-1 ring-[#2c706e]/10 ring-inset transition-transform duration-300 group-hover:scale-105">
              <Wallet size={20} />
            </div>
            <span className="rounded-full border border-[#e2ecec] bg-[#f6fafa] px-2.5 py-1 text-[11px] leading-none font-medium text-[#6b838e]">
              Total earnings
            </span>
          </div>

          <p className="mt-4 text-xs font-medium text-[#5c7482]">Total Revenue</p>
          <h2 className="mt-1.5 text-2xl leading-none font-bold tracking-tight text-[#16303f] tabular-nums">
            {formatCurrency(analytics.totalRevenue)}
          </h2>
          <p className="mt-2 text-xs text-[#8aa0aa]">
            From paid consultations
          </p>
          <span
            className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#193f5b] to-[#378a88] opacity-80"
            aria-hidden="true"
          />
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-[#e2ecec] bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#b9d8d6]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 ring-1 ring-sky-600/10 ring-inset transition-transform duration-300 group-hover:scale-105">
              <CalendarCheck size={20} />
            </div>
            <span className="rounded-full border border-[#e2ecec] bg-[#f6fafa] px-2.5 py-1 text-[11px] leading-none font-medium text-[#6b838e]">
              All time
            </span>
          </div>

          <p className="mt-4 text-xs font-medium text-[#5c7482]">
            Confirmed Appointments
          </p>
          <h2 className="mt-1.5 text-2xl leading-none font-bold tracking-tight text-[#16303f] tabular-nums">
            {analytics.totalAppointments}
          </h2>
          <p className="mt-2 text-xs text-[#8aa0aa]">
            Successfully confirmed bookings
          </p>
          <span
            className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-sky-600 to-sky-400 opacity-80"
            aria-hidden="true"
          />
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-[#e2ecec] bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#b9d8d6] sm:col-span-2 xl:col-span-1">
          <div className="flex items-start justify-between gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 ring-1 ring-amber-600/10 ring-inset transition-transform duration-300 group-hover:scale-105">
              <Star size={20} />
            </div>
            <span className="rounded-full border border-[#e2ecec] bg-[#f6fafa] px-2.5 py-1 text-[11px] leading-none font-medium text-[#6b838e]">
              Patient feedback
            </span>
          </div>

          <p className="mt-4 text-xs font-medium text-[#5c7482]">Average Rating</p>
          <h2 className="mt-1.5 text-2xl leading-none font-bold tracking-tight text-[#16303f]">
            Not available
          </h2>
          <p className="mt-2 text-xs text-[#8aa0aa]">
            Pending review system integration
          </p>
          <span
            className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-amber-500 to-amber-300 opacity-80"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Analytics */}
      <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
        {/* Appointment Chart */}
        <section className="rounded-2xl border border-[#e2ecec] bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight text-[#16303f]">
                Appointment Overview
              </h2>
              <p className="mt-0.5 text-xs text-[#6b838e]">
                Monthly confirmed appointments
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-medium text-[#5c7482]">
              <span className="size-2 rounded-full bg-[#378a88]" />
              Appointments
            </div>
          </div>

          {monthlyData.length > 0 ? (
            <>
              <div className="mt-6 flex h-44 items-end gap-2 border-b border-[#eef4f4] pb-2 sm:gap-4">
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
                      <span className="text-[11px] font-semibold text-[#16303f] tabular-nums">
                        {item.total}
                      </span>

                      <div
                        className="flex w-full flex-1 items-end justify-center"
                      >
                        <div
                          className="w-full max-w-9 rounded-t-lg bg-gradient-to-t from-[#193f5b] via-[#2c706e] to-[#378a88] transition-all duration-300 group-hover:from-[#16303f] group-hover:via-[#245a69] group-hover:to-[#2c706e]"
                          style={{ height: `${height}%` }}
                        />
                      </div>

                      <span className="text-[11px] text-[#8aa0aa]">
                        {monthNames[item.month - 1]}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-[13px] text-[#5c7482]">
                  Total appointments
                </span>
                <span className="text-sm font-bold text-[#16303f] tabular-nums">
                  {totalMonthlyAppointments}
                </span>
              </div>
            </>
          ) : (
            <div className="flex min-h-44 flex-col items-center justify-center text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-[#eaf3f3] text-[#2c706e] ring-1 ring-[#2c706e]/10 ring-inset">
                <ChartNoAxesCombined size={22} />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#16303f]">
                No appointment activity yet
              </p>
              <p className="mt-1 max-w-xs text-[13px] leading-relaxed text-[#6b838e]">
                Monthly appointment statistics will appear here when you
                receive confirmed bookings.
              </p>
            </div>
          )}
        </section>

        {/* Performance Summary */}
        <section className="rounded-2xl border border-[#e2ecec] bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] sm:p-6">
          <div className="flex items-center gap-3.5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#eaf3f3] text-[#2c706e] ring-1 ring-[#2c706e]/10 ring-inset">
              <Activity size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold tracking-tight text-[#16303f]">
                Performance Summary
              </h2>
              <p className="mt-0.5 text-xs text-[#6b838e]">
                Your practice at a glance
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] text-[#5c7482]">
                Confirmed appointments
              </span>
              <span className="text-sm font-bold text-[#16303f] tabular-nums">
                {analytics.totalAppointments}
              </span>
            </div>

            <div className="h-px bg-[#eef4f4]" />

            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] text-[#5c7482]">
                Monthly recorded bookings
              </span>
              <span className="text-sm font-bold text-[#16303f] tabular-nums">
                {totalMonthlyAppointments}
              </span>
            </div>

            <div className="h-px bg-[#eef4f4]" />

            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] text-[#5c7482]">
                Latest recorded month
              </span>
              <span className="text-sm font-bold text-[#16303f]">
                {latestMonth
                  ? `${monthNames[latestMonth.month - 1]} ${latestMonth.year}`
                  : "No data"}
              </span>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-[#d6e8e6] bg-gradient-to-r from-[#eef7f6] to-[#f8fbfb] p-4">
            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#193f5b]">
              <ArrowUpRight size={15} className="text-[#378a88]" />
              Grow your practice
            </div>
            <p className="mt-1.5 text-xs leading-5 text-[#5c7482]">
              Keep providing quality consultations and track your practice
              performance here.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
