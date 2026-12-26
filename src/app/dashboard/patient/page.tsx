
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  CalendarClock,
  CalendarDays,
  Clock3,
  CreditCard,
  MapPin,
  Search,
  Stethoscope,
  Video,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import DashboardEmptyState from "@/components/dashboard/shared/DashboardEmptyState";
import DashboardReveal from "@/components/dashboard/shared/DashboardReveal";
import DashboardStatCard from "@/components/dashboard/shared/DashboardStatCard";
import DashboardWelcome from "@/components/dashboard/shared/DashboardWelcome";
import { getPatientDashboard } from "@/hooks/dashboard/usePatientDashboard";
import { formatPaidAt } from "@/lib/appointments/format";
import type {
  PatientAppointment,
  PatientAppointmentStatus,
} from "@/types/dashboard/patient.types";

const STATUS_STYLES: Record<PatientAppointmentStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  confirmed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  "in-progress": "border-blue-200 bg-blue-50 text-blue-700",
  completed: "border-slate-200 bg-slate-100 text-slate-600",
  cancelled: "border-red-200 bg-red-50 text-red-700",
};

function formatStatus(status: PatientAppointmentStatus) {
  if (status === "in-progress") return "In progress";

  return status.charAt(0).toUpperCase() + status.slice(1);
}

function formatScheduleDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-BD", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

function formatScheduleTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-BD", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Dhaka",
  }).format(date);
}

function AppointmentCard({
  appointment,
}: {
  appointment: PatientAppointment;
}) {
  const ModeIcon = appointment.mode === "online" ? Video : MapPin;

  return (
    <li>
      <article className="group rounded-xl border border-slate-200/80 bg-white p-4 transition-all duration-200 hover:border-brand/30 hover:shadow-[0_10px_30px_-20px_rgba(15,23,42,0.25)] sm:p-4.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand-dark">
              <Stethoscope className="size-5" />
            </span>

            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-slate-900">
                {appointment.doctorName}
              </h3>
              <p className="mt-1 truncate text-xs text-slate-500">
                {appointment.specialization}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex w-fit shrink-0 items-center rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${STATUS_STYLES[appointment.status]}`}
          >
            {formatStatus(appointment.status)}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5 text-brand" />
            {formatScheduleDate(appointment.scheduledAt)}
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="size-3.5 text-brand" />
            {formatScheduleTime(appointment.scheduledAt)}
          </span>

          <span className="inline-flex items-center gap-1.5">
            <ModeIcon className="size-3.5 text-brand" />
            {appointment.mode === "online" ? "Online" : "In-person"}
          </span>
        </div>
      </article>
    </li>
  );
}

export default async function PatientDashboardPage() {
  const {
    stats,
    upcomingAppointments,
    recentActivity,
    error,
  } = await getPatientDashboard();

  const today = new Intl.DateTimeFormat("en-BD", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(new Date());

  return (
    <div className="space-y-6 pb-6">
      {/* Welcome */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <DashboardWelcome role="patient" />

        <div className="flex w-fit items-center gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-500">
          <CalendarDays className="size-3.5 text-brand" />
          {today}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/80 p-4"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />

          <div>
            <p className="text-sm font-semibold text-red-800">
              Dashboard data unavailable
            </p>
            <p className="mt-1 text-xs leading-relaxed text-red-700">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* Statistics */}
      <DashboardReveal>
        <section
          aria-label="Patient statistics"
          className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
        >
          {stats.map((stat) => (
            <DashboardStatCard key={stat.title} {...stat} />
          ))}
        </section>
      </DashboardReveal>

      {/* Main dashboard content */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.8fr)]">
        {/* Upcoming appointments */}
        <DashboardReveal delay={0.05}>
          <section
            aria-labelledby="patient-appointments-heading"
            className="h-full rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_4px_24px_-18px_rgba(15,23,42,0.18)] sm:p-5"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand-dark">
                  <CalendarClock className="size-[18px]" />
                </span>

                <div className="min-w-0">
                  <h2
                    id="patient-appointments-heading"
                    className="text-sm font-semibold tracking-tight text-slate-900"
                  >
                    Upcoming Appointments
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Your next scheduled consultations.
                  </p>
                </div>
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

            {error ? (
              <DashboardEmptyState
                icon={AlertCircle}
                title="Appointments unavailable"
                description="Your appointment information could not be loaded."
                className="min-h-[220px]"
              />
            ) : upcomingAppointments.length > 0 ? (
              <ul className="space-y-3">
                {upcomingAppointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                  />
                ))}
              </ul>
            ) : (
              <DashboardEmptyState
                icon={CalendarClock}
                title="No upcoming appointments"
                description="Your next consultation will appear here after you book a specialist."
                className="min-h-[220px]"
                action={
                  <Button
                    render={<Link href="/doctors" />}
                    className="rounded-lg bg-brand px-4 text-white hover:bg-brand-dark"
                  >
                    <Search className="size-4" />
                    Find a Doctor
                  </Button>
                }
              />
            )}
          </section>
        </DashboardReveal>

        {/* Quick access */}
        <DashboardReveal delay={0.1}>
          <section className="flex h-full flex-col gap-3.5">
            <div className="rounded-2xl bg-[#0D6046] p-5 text-white shadow-[0_12px_30px_-18px_rgba(13,96,70,0.55)]">
              <div className="flex items-center justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/10">
                  <Activity className="size-5" />
                </span>

                <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-emerald-50">
                  CARESYNC
                </span>
              </div>

              <h2 className="mt-5 text-lg font-semibold tracking-tight">
                Your care, all in one place.
              </h2>

              <p className="mt-2 max-w-xs text-xs leading-relaxed text-emerald-50/80">
                Find specialists, manage consultations and keep track of your
                healthcare journey.
              </p>

              <Button
                render={<Link href="/doctors" />}
                className="mt-5 h-10 rounded-lg bg-white px-4 text-xs font-semibold text-[#0D6046] hover:bg-emerald-50"
              >
                Explore Specialists
                <ArrowUpRight className="size-4" />
              </Button>
            </div>

            <Link
              href="/dashboard/patient/appointments"
              className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 transition-all duration-200 hover:border-brand/40 hover:shadow-sm"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                  <CalendarDays className="size-[18px]" />
                </span>

                <span className="min-w-0">
                  <span className="block text-[13px] font-semibold text-slate-900">
                    My Appointments
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    Review your consultations.
                  </span>
                </span>
              </span>

              <ArrowUpRight className="size-[18px] shrink-0 text-slate-400 transition-colors group-hover:text-brand-dark" />
            </Link>

            <Link
              href="/dashboard/patient/payment-history"
              className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 transition-all duration-200 hover:border-brand/40 hover:shadow-sm"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <CreditCard className="size-[18px]" />
                </span>

                <span className="min-w-0">
                  <span className="block text-[13px] font-semibold text-slate-900">
                    Payment History
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    Review your transactions.
                  </span>
                </span>
              </span>

              <ArrowUpRight className="size-[18px] shrink-0 text-slate-400 transition-colors group-hover:text-brand-dark" />
            </Link>
          </section>
        </DashboardReveal>
      </div>

      {/* Recent Activity */}
      {!error && (
        <DashboardReveal delay={0.1}>
          <section
            aria-labelledby="patient-activity-heading"
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_4px_24px_-18px_rgba(15,23,42,0.18)] sm:p-5"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                  <Activity className="size-[18px]" />
                </span>

                <div>
                  <h2
                    id="patient-activity-heading"
                    className="text-sm font-semibold tracking-tight text-slate-900"
                  >
                    Recent Activity
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Your latest booking and payment updates.
                  </p>
                </div>
              </div>
            </div>

            {recentActivity.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {recentActivity.map((item) => {
                  const Icon = item.icon;

                  return (
                    <li
                      key={item.id}
                      className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-600">
                        <Icon className="size-4" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-semibold text-slate-800">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          {item.description}
                        </p>
                      </div>

                      <time
                        dateTime={item.timestamp}
                        className="shrink-0 pt-0.5 text-[10px] font-medium text-slate-400"
                      >
                        {formatPaidAt(item.timestamp)}
                      </time>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <DashboardEmptyState
                icon={Activity}
                title="No recent activity"
                description="Your appointment bookings and verified payment updates will appear here."
                className="min-h-[170px]"
              />
            )}
          </section>
        </DashboardReveal>
      )}
    </div>
  );
}
