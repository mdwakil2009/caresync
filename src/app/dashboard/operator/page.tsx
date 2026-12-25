import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  CalendarRange,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import DashboardEmptyState from "@/components/dashboard/shared/DashboardEmptyState";
import DashboardReveal from "@/components/dashboard/shared/DashboardReveal";
import DashboardStatCard from "@/components/dashboard/shared/DashboardStatCard";
import DashboardWelcome from "@/components/dashboard/shared/DashboardWelcome";
import { useOperatorDashboard } from "@/hooks/dashboard/useOperatorDashboard";

export default function OperatorDashboardPage() {
  const { stats } = useOperatorDashboard();

  return (
    <div className="space-y-5">
      <DashboardWelcome role="operator" />

      {/* Statistics */}
      <DashboardReveal>
        <section aria-label="Statistics" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <DashboardStatCard key={stat.title} {...stat} />
          ))}
        </section>
      </DashboardReveal>

      {/* Today's schedule */}
      <DashboardReveal delay={0.05}>
        <section aria-labelledby="operator-schedule-heading">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2
                id="operator-schedule-heading"
                className="text-[15px] font-semibold leading-snug tracking-tight text-slate-900"
              >
                Today&apos;s Schedule
              </h2>
              <p className="mt-0.5 text-[12.5px] text-slate-500">
                Slots and consultations for today.
              </p>
            </div>

            <Button
              variant="ghost"
              size="sm"
              render={<Link href="/dashboard/operator/schedule" />}
              className="shrink-0 text-brand hover:text-brand-dark"
            >
              Open schedule
              <ArrowUpRight className="size-4" />
            </Button>
          </div>

          <DashboardEmptyState
            icon={CalendarRange}
            title="No slots scheduled"
            description="Once availability is configured, today's consultations and open slots will appear here."
            action={
              <Button variant="outline" render={<Link href="/dashboard/operator/slots" />}>
                Manage slots
              </Button>
            }
          />
        </section>
      </DashboardReveal>

      {/* Upcoming patients + activity */}
      <div className="grid gap-3.5 lg:grid-cols-2">
        <DashboardReveal delay={0.05}>
          <section aria-labelledby="operator-patients-heading" className="h-full">
            <div className="mb-3">
              <h2
                id="operator-patients-heading"
                className="text-[15px] font-semibold leading-snug tracking-tight text-slate-900"
              >
                Upcoming Patients
              </h2>
              <p className="mt-0.5 text-[12.5px] text-slate-500">
                Patients booked into your next slots.
              </p>
            </div>

            <DashboardEmptyState
              className="h-[calc(100%-4.5rem)]"
              icon={Users}
              title="No patients queued"
              description="Patient bookings will appear here as soon as your schedule goes live."
            />
          </section>
        </DashboardReveal>

        <DashboardReveal delay={0.05}>
          <section aria-labelledby="operator-activity-heading" className="h-full">
            <div className="mb-3">
              <h2
                id="operator-activity-heading"
                className="text-[15px] font-semibold leading-snug tracking-tight text-slate-900"
              >
                Recent Activity
              </h2>
              <p className="mt-0.5 text-[12.5px] text-slate-500">
                Updates from your practice.
              </p>
            </div>

            <DashboardEmptyState
              className="h-[calc(100%-4.5rem)]"
              icon={Activity}
              title="No activity yet"
              description="Booking confirmations, prescription updates and payout notices will show up here."
            />
          </section>
        </DashboardReveal>
      </div>

      {/* Quick link */}
      <DashboardReveal delay={0.05}>
        <Link
          href="/dashboard/operator/patients"
          className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 transition-colors duration-150 hover:border-brand/40"
        >
          <span className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <CalendarDays className="size-[18px]" />
            </span>
            <span>
              <span className="block text-[13.5px] font-semibold leading-tight text-slate-900">
                My Patients
              </span>
              <span className="mt-1 block text-[12.5px] leading-relaxed text-slate-500">
                Open the full patient list and visit history.
              </span>
            </span>
          </span>
          <ArrowUpRight className="size-[18px] shrink-0 text-slate-400 transition-colors group-hover:text-brand-dark" />
        </Link>
      </DashboardReveal>
    </div>
  );
}
