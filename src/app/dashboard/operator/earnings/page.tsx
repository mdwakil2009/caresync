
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
          <div className="flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft shadow-[0_8px_20px_-16px_rgba(25,63,91,0.35)]">
            <span className="size-1.5 rounded-full bg-brand" />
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
        <div className="group relative overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-line">
          <div className="flex items-start justify-between gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand ring-1 ring-brand/10 ring-inset transition-transform duration-300 group-hover:scale-105">
              <Wallet size={20} />
            </div>
            <span className="rounded-full border border-line bg-surface/60 px-2.5 py-1 text-[11px] leading-none font-medium text-ink-muted">
              Total earnings
            </span>
          </div>

          <p className="mt-4 text-xs font-medium text-ink-soft">Total Revenue</p>
          <h2 className="mt-1.5 text-2xl leading-none font-bold tracking-tight text-ink tabular-nums">
            {formatCurrency(analytics.totalRevenue)}
          </h2>
          <p className="mt-2 text-xs text-ink-muted">
            From paid consultations
          </p>
          <span
            className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-ink to-brand opacity-80"
            aria-hidden="true"
          />
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-line">
          <div className="flex items-start justify-between gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 ring-1 ring-sky-600/10 ring-inset transition-transform duration-300 group-hover:scale-105">
              <CalendarCheck size={20} />
            </div>
            <span className="rounded-full border border-line bg-surface/60 px-2.5 py-1 text-[11px] leading-none font-medium text-ink-muted">
              All time
            </span>
          </div>

          <p className="mt-4 text-xs font-medium text-ink-soft">
            Confirmed &amp; Completed
          </p>
          <h2 className="mt-1.5 text-2xl leading-none font-bold tracking-tight text-ink tabular-nums">
            {analytics.totalAppointments}
          </h2>
          <p className="mt-2 text-xs text-ink-muted">
            {analytics.completedAppointments ?? 0} completed consultation
            {(analytics.completedAppointments ?? 0) === 1 ? "" : "s"}
          </p>
          <span
            className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-sky-600 to-sky-400 opacity-80"
            aria-hidden="true"
          />
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-line sm:col-span-2 xl:col-span-1">
          <div className="flex items-start justify-between gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 ring-1 ring-amber-600/10 ring-inset transition-transform duration-300 group-hover:scale-105">
              <Star size={20} />
            </div>
            <span className="rounded-full border border-line bg-surface/60 px-2.5 py-1 text-[11px] leading-none font-medium text-ink-muted">
              Patient feedback
            </span>
          </div>

          <p className="mt-4 text-xs font-medium text-ink-soft">Average Rating</p>
          <h2 className="mt-1.5 text-2xl leading-none font-bold tracking-tight text-ink">
            Not available
          </h2>
          <p className="mt-2 text-xs text-ink-muted">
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
        <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight text-ink">
                Appointment Overview
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Monthly confirmed appointments
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-medium text-ink-soft">
              <span className="size-2 rounded-full bg-brand" />
              Appointments
            </div>
          </div>

          {monthlyData.length > 0 ? (
            <>
              <div className="mt-6 flex h-44 items-end gap-2 border-b border-line/70 pb-2 sm:gap-4">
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
                      <span className="text-[11px] font-semibold text-ink tabular-nums">
                        {item.total}
                      </span>

                      <div
                        className="flex w-full flex-1 items-end justify-center"
                      >
                        <div
                          className="w-full max-w-9 rounded-t-lg bg-gradient-to-t from-ink via-brand to-brand transition-all duration-300 group-hover:from-ink group-hover:via-brand group-hover:to-brand"
                          style={{ height: `${height}%` }}
                        />
                      </div>

                      <span className="text-[11px] text-ink-muted">
                        {monthNames[item.month - 1]}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-[13px] text-ink-soft">
                  Total appointments
                </span>
                <span className="text-sm font-bold text-ink tabular-nums">
                  {totalMonthlyAppointments}
                </span>
              </div>
            </>
          ) : (
            <div className="flex min-h-44 flex-col items-center justify-center text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand ring-1 ring-brand/10 ring-inset">
                <ChartNoAxesCombined size={22} />
              </div>
              <p className="mt-3 text-sm font-semibold text-ink">
                No appointment activity yet
              </p>
              <p className="mt-1 max-w-xs text-[13px] leading-relaxed text-ink-muted">
                Monthly appointment statistics will appear here when you
                receive confirmed bookings.
              </p>
            </div>
          )}
        </section>

        {/* Performance Summary */}
        <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] sm:p-6">
          <div className="flex items-center gap-3.5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand ring-1 ring-brand/10 ring-inset">
              <Activity size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold tracking-tight text-ink">
                Performance Summary
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Your practice at a glance
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] text-ink-soft">
                Confirmed appointments
              </span>
              <span className="text-sm font-bold text-ink tabular-nums">
                {analytics.totalAppointments}
              </span>
            </div>

            <div className="h-px bg-line/70" />

            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] text-ink-soft">
                Monthly recorded bookings
              </span>
              <span className="text-sm font-bold text-ink tabular-nums">
                {totalMonthlyAppointments}
              </span>
            </div>

            <div className="h-px bg-line/70" />

            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] text-ink-soft">
                Latest recorded month
              </span>
              <span className="text-sm font-bold text-ink">
                {latestMonth
                  ? `${monthNames[latestMonth.month - 1]} ${latestMonth.year}`
                  : "No data"}
              </span>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-line bg-gradient-to-r from-brand-soft to-surface/30 p-4">
            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
              <ArrowUpRight size={15} className="text-brand" />
              Grow your practice
            </div>
            <p className="mt-1.5 text-xs leading-5 text-ink-soft">
              Keep providing quality consultations and track your practice
              performance here.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
