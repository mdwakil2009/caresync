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
  Sparkles,
  Stethoscope,
  Video,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import DashboardEmptyState from "@/components/dashboard/shared/DashboardEmptyState";
import DashboardReveal from "@/components/dashboard/shared/DashboardReveal";
import DashboardStatCard from "@/components/dashboard/shared/DashboardStatCard";
import DashboardStatusBadge, {
  type DashboardStatusTone,
} from "@/components/dashboard/shared/DashboardStatusBadge";
import DashboardWelcome from "@/components/dashboard/shared/DashboardWelcome";
import { getPatientDashboard } from "@/hooks/dashboard/usePatientDashboard";
import { formatPaidAt } from "@/lib/appointments/format";
import type {
  PatientAppointment,
  PatientAppointmentStatus,
} from "@/types/dashboard/patient.types";

const STATUS_META: Record<
  PatientAppointmentStatus,
  { label: string; tone: DashboardStatusTone }
> = {
  pending: { label: "Pending", tone: "warning" },
  confirmed: { label: "Confirmed", tone: "success" },
  "in-progress": { label: "In progress", tone: "info" },
  completed: { label: "Completed", tone: "neutral" },
  cancelled: { label: "Cancelled", tone: "danger" },
};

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
  const meta = STATUS_META[appointment.status];

  return (
    <li>
      <article className="group relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-white to-surface/30 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-line hover:shadow-[0_18px_36px_-24px_rgba(25,63,91,0.4)] sm:p-5">
        <span
          className="pointer-events-none absolute -top-10 -right-8 size-28 rounded-full bg-brand/8 blur-2xl transition-opacity duration-300 group-hover:bg-brand/14"
          aria-hidden="true"
        />

        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-soft to-line text-brand ring-1 ring-brand/10 ring-inset transition-transform duration-300 group-hover:scale-105">
              <Stethoscope className="size-5" />
            </span>

            <div className="min-w-0">
              <h3 className="truncate text-[15px] font-semibold tracking-tight text-ink">
                {appointment.doctorName}
              </h3>
              <p className="mt-0.5 truncate text-xs text-ink-muted">
                {appointment.specialization}
              </p>
            </div>
          </div>

          <DashboardStatusBadge tone={meta.tone} dot>
            {meta.label}
          </DashboardStatusBadge>
        </div>

        <div className="relative mt-4 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-line/70 pt-3.5 text-xs font-medium text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-4 text-brand" />
            {formatScheduleDate(appointment.scheduledAt)}
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="size-4 text-brand" />
            {formatScheduleTime(appointment.scheduledAt)}
          </span>

          <span className="inline-flex items-center gap-1.5">
            <ModeIcon className="size-4 text-brand" />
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <DashboardWelcome role="patient" />

        <div className="flex w-fit items-center gap-2.5 rounded-2xl border border-line bg-white/90 px-3.5 py-2.5 text-xs font-medium text-ink-soft shadow-[0_8px_20px_-16px_rgba(25,63,91,0.35)]">
          <span className="flex size-7 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <CalendarDays className="size-3.5" />
          </span>
          {today}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-200/80 bg-red-50/80 p-4"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-red-600 shadow-sm">
            <AlertCircle className="size-4" />
          </span>

          <div>
            <p className="text-sm font-semibold text-red-800">
              Dashboard data unavailable
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-red-700">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* Statistics */}
      <DashboardReveal>
        <section
          aria-label="Patient statistics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {stats.map((stat, index) => (
            <DashboardReveal key={stat.title} delay={index * 0.04}>
              <DashboardStatCard {...stat} />
            </DashboardReveal>
          ))}
        </section>
      </DashboardReveal>

      {/* Main dashboard content */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(290px,0.85fr)]">
        {/* Upcoming appointments */}
        <DashboardReveal delay={0.05}>
          <section
            aria-labelledby="patient-appointments-heading"
            className="h-full rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] sm:p-6"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand ring-1 ring-brand/10 ring-inset">
                  <CalendarClock className="size-5" />
                </span>

                <div className="min-w-0">
                  <h2
                    id="patient-appointments-heading"
                    className="truncate text-[15px] font-semibold tracking-tight text-ink"
                  >
                    Upcoming Appointments
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Your next scheduled consultations.
                  </p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                render={<Link href="/dashboard/patient/appointments" />}
                className="shrink-0 rounded-xl px-3 text-brand hover:bg-brand-soft hover:text-ink"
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
                className="min-h-[240px]"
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
                className="min-h-[240px]"
                action={
                  <Button render={<Link href="/doctors" />}>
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
          <section className="flex h-full flex-col gap-4">
            <div className="cs-hero-mesh relative overflow-hidden rounded-2xl p-5 text-white shadow-[0_24px_46px_-24px_rgba(25,63,91,0.65)] sm:p-6">
              <div
                className="pointer-events-none absolute -top-16 -right-12 size-48 rounded-full border border-white/10"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -top-8 -right-4 size-32 rounded-full border border-white/10"
                aria-hidden="true"
              />

              <div className="relative flex items-center justify-between gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-white/12 ring-1 ring-white/15 ring-inset backdrop-blur">
                  <Activity className="size-5" />
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] text-emerald-50">
                  <Sparkles className="size-3" />
                  CARESYNC
                </span>
              </div>

              <h2 className="relative mt-5 text-xl leading-snug font-semibold tracking-tight">
                Your care, all in one place.
              </h2>

              <p className="relative mt-2 max-w-xs text-[13px] leading-relaxed text-teal-100/85">
                Find specialists, manage consultations and keep track of your
                healthcare journey.
              </p>

              <Button
                render={<Link href="/doctors" />}
                className="relative mt-5 h-10 rounded-xl bg-white px-4 text-xs font-semibold text-ink shadow-[0_12px_24px_-14px_rgba(0,0,0,0.5)] hover:bg-brand-soft hover:text-ink"
              >
                Explore Specialists
                <ArrowUpRight className="size-4" />
              </Button>
            </div>

            <Link
              href="/dashboard/patient/appointments"
              className="cs-card cs-card-hover group flex items-center justify-between gap-3 p-4"
            >
              <span className="flex min-w-0 items-center gap-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 ring-1 ring-sky-600/10 ring-inset">
                  <CalendarDays className="size-5" />
                </span>

                <span className="min-w-0">
                  <span className="block text-[13.5px] font-semibold text-ink">
                    My Appointments
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-muted">
                    Review your consultations.
                  </span>
                </span>
              </span>

              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface text-ink-muted transition-colors group-hover:bg-brand-soft group-hover:text-ink">
                <ArrowUpRight className="size-4" />
              </span>
            </Link>

            <Link
              href="/dashboard/patient/payment-history"
              className="cs-card cs-card-hover group flex items-center justify-between gap-3 p-4"
            >
              <span className="flex min-w-0 items-center gap-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10 ring-inset">
                  <CreditCard className="size-5" />
                </span>

                <span className="min-w-0">
                  <span className="block text-[13.5px] font-semibold text-ink">
                    Payment History
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-muted">
                    Review your transactions.
                  </span>
                </span>
              </span>

              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface text-ink-muted transition-colors group-hover:bg-brand-soft group-hover:text-ink">
                <ArrowUpRight className="size-4" />
              </span>
            </Link>
          </section>
        </DashboardReveal>
      </div>

      {/* Recent Activity */}
      {!error && (
        <DashboardReveal delay={0.1}>
          <section
            aria-labelledby="patient-activity-heading"
            className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-700 ring-1 ring-violet-600/10 ring-inset">
                  <Activity className="size-5" />
                </span>

                <div>
                  <h2
                    id="patient-activity-heading"
                    className="text-[15px] font-semibold tracking-tight text-ink"
                  >
                    Recent Activity
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Your latest booking and payment updates.
                  </p>
                </div>
              </div>
            </div>

            {recentActivity.length > 0 ? (
              <ul className="divide-y divide-line/70">
                {recentActivity.map((item) => {
                  const Icon = item.icon;

                  return (
                    <li
                      key={item.id}
                      className="group flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0"
                    >
                      <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface text-ink-soft ring-1 ring-line ring-inset transition-colors group-hover:bg-brand-soft group-hover:text-brand">
                        <Icon className="size-4" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-semibold text-ink">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                          {item.description}
                        </p>
                      </div>

                      <time
                        dateTime={item.timestamp}
                        className="shrink-0 pt-0.5 text-[11px] font-medium text-ink-muted"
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
                className="min-h-[180px]"
              />
            )}
          </section>
        </DashboardReveal>
      )}
    </div>
  );
}
