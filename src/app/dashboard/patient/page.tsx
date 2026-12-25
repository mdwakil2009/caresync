import Link from "next/link";
import { Activity, ArrowUpRight, CalendarClock, CalendarDays, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import DashboardEmptyState from "@/components/dashboard/shared/DashboardEmptyState";
import DashboardReveal from "@/components/dashboard/shared/DashboardReveal";
import DashboardStatCard from "@/components/dashboard/shared/DashboardStatCard";
import DashboardWelcome from "@/components/dashboard/shared/DashboardWelcome";
import { usePatientDashboard } from "@/hooks/dashboard/usePatientDashboard";

export default function PatientDashboardPage() {
  const { stats, upcomingAppointments } = usePatientDashboard();

  return (
    <div className="space-y-5">
      <DashboardWelcome role="patient" />

      {/* Statistics */}
      <DashboardReveal>
        <section aria-label="Statistics" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <DashboardStatCard key={stat.title} {...stat} />
          ))}
        </section>
      </DashboardReveal>

      {/* Upcoming appointments */}
      <DashboardReveal delay={0.05}>
        <section aria-labelledby="patient-appointments-heading">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2
                id="patient-appointments-heading"
                className="text-[15px] font-semibold leading-snug tracking-tight text-slate-900"
              >
                Upcoming Appointments
              </h2>
              <p className="mt-0.5 text-[12.5px] text-slate-500">
                Your next consultations will appear here.
              </p>
            </div>

            <Button
              variant="ghost"
              size="sm"
              render={<Link href="/dashboard/patient/appointments" />}
              className="shrink-0 text-brand hover:text-brand-dark"
            >
              View all
              <ArrowUpRight className="size-4" />
            </Button>
          </div>

          <DashboardEmptyState
            icon={CalendarClock}
            title="No upcoming appointments"
            description={
              upcomingAppointments.length === 0
                ? "When you book a consultation, it will show up here with the date, time and doctor."
                : ""
            }
            action={
              <Button variant="outline" render={<Link href="/doctors" />}>
                <Search className="size-4" />
                Find a Doctor
              </Button>
            }
          />
        </section>
      </DashboardReveal>

      {/* Recent activity */}
      <DashboardReveal delay={0.05}>
        <section aria-labelledby="patient-activity-heading">
          <div className="mb-3">
            <h2
              id="patient-activity-heading"
              className="text-[15px] font-semibold leading-snug tracking-tight text-slate-900"
            >
              Recent Activity
            </h2>
            <p className="mt-0.5 text-[12.5px] text-slate-500">
              Updates from your CareSync account.
            </p>
          </div>

          <DashboardEmptyState
            icon={Activity}
            title="No activity yet"
            description="Account events such as bookings, reminders and payment receipts will appear here."
          />
        </section>
      </DashboardReveal>

      {/* Quick actions */}
      <DashboardReveal delay={0.05}>
        <section aria-label="Quick actions" className="grid gap-3.5 md:grid-cols-2">
          <Link
            href="/doctors"
            className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 transition-colors duration-150 hover:border-brand/40"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand-dark">
                <Search className="size-[18px]" />
              </span>
              <span>
                <span className="block text-[13.5px] font-semibold leading-tight text-slate-900">
                  Find Specialists
                </span>
                <span className="mt-1 block text-[12.5px] leading-relaxed text-slate-500">
                  Explore verified medical professionals.
                </span>
              </span>
            </span>
            <ArrowUpRight className="size-[18px] shrink-0 text-slate-400 transition-colors group-hover:text-brand-dark" />
          </Link>

          <Link
            href="/dashboard/patient/appointments"
            className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 transition-colors duration-150 hover:border-brand/40"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <CalendarDays className="size-[18px]" />
              </span>
              <span>
                <span className="block text-[13.5px] font-semibold leading-tight text-slate-900">
                  My Appointments
                </span>
                <span className="mt-1 block text-[12.5px] leading-relaxed text-slate-500">
                  Review past and upcoming visits.
                </span>
              </span>
            </span>
            <ArrowUpRight className="size-[18px] shrink-0 text-slate-400 transition-colors group-hover:text-brand-dark" />
          </Link>
        </section>
      </DashboardReveal>
    </div>
  );
}
