import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  History,
  MapPin,
  ReceiptText,
  Search,
  Stethoscope,
  Video,
  Wallet,
  ArrowUpRight,
  Activity,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import DashboardEmptyState from "@/components/dashboard/shared/DashboardEmptyState";
import DashboardPageHeader from "@/components/dashboard/shared/DashboardPageHeader";
import DashboardStatusBadge, {
  type DashboardStatusTone,
} from "@/components/dashboard/shared/DashboardStatusBadge";
import { getMyAppointments } from "@/lib/actions/dashboard/operator.action";
import {
  formatCurrency,
  formatDoctorName,
  formatPaidAt,
  formatShortAppointmentDate,
  formatTime,
  getBookingReference,
  getConsultationModeLabel,
  getCurrentTimestamp,
  getSlotEndTimestamp,
} from "@/lib/appointments/format";
import type {
  AppointmentDoctorSummary,
  AppointmentRecord,
} from "@/types/appointments";

export const instant = false;

export const metadata: Metadata = {
  title: "My Appointments",
  description: "View and manage your CareSync appointments.",
};

export default async function PatientAppointmentsPage() {
  const result = await getMyAppointments();
  const appointments = result.appointments;

  const now = getCurrentTimestamp();

  const upcoming = appointments
    .filter(
      (appointment) =>
        appointment.status !== "Cancelled" &&
        getSlotEndTimestamp(appointment.date, appointment.endTime) > now,
    )
    .sort((a, b) =>
      `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
    );

  const past = appointments
    .filter(
      (appointment) =>
        appointment.status === "Cancelled" ||
        getSlotEndTimestamp(appointment.date, appointment.endTime) <= now,
    )
    .sort((a, b) =>
      `${b.date} ${b.startTime}`.localeCompare(`${a.date} ${a.startTime}`),
    );

  return (
    <div className="space-y-7 pb-6">
      <DashboardPageHeader
        eyebrow="Patient Portal"
        title="My Appointments"
        description="Manage your consultations and keep track of your healthcare journey."
        actions={
          <Button render={<Link href="/doctors" />} className="h-11 px-5">
            <Search className="size-4" />
            Find a Doctor
          </Button>
        }
      />

      {!result.success ? (
        <DashboardEmptyState
          icon={AlertCircle}
          title="Unable to load your appointments"
          description={
            result.message ||
            "We couldn't load your appointments right now. Please try again."
          }
          className="min-h-[320px] bg-white"
          action={
            <Button
              variant="outline"
              render={<Link href="/dashboard/patient/appointments" />}
            >
              Try Again
            </Button>
          }
        />
      ) : appointments.length === 0 ? (
        <DashboardEmptyState
          icon={CalendarClock}
          title="No appointments yet"
          description="Once you book a consultation, it will appear here with its doctor, schedule and payment status."
          className="min-h-[340px] bg-white"
          action={
            <Button render={<Link href="/doctors" />}>
              <Search className="size-4" />
              Find a Doctor
            </Button>
          }
        />
      ) : (
        <div className="space-y-9">
          {/* Summary Cards */}
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryStat
              label="Total Appointments"
              value={appointments.length}
              tone="slate"
              icon={CalendarDays}
              description="All bookings"
            />

            <SummaryStat
              label="Confirmed"
              value={
                appointments.filter(
                  (appointment) =>
                    appointment.status === "Confirmed" &&
                    appointment.paymentStatus === "Paid",
                ).length
              }
              tone="green"
              icon={CheckCircle2}
              description="Payment verified"
            />

            <SummaryStat
              label="Pending"
              value={
                appointments.filter(
                  (appointment) => appointment.status === "Pending",
                ).length
              }
              tone="amber"
              icon={Clock3}
              description="Awaiting confirmation"
            />

            <SummaryStat
              label="Cancelled"
              value={
                appointments.filter(
                  (appointment) => appointment.status === "Cancelled",
                ).length
              }
              tone="red"
              icon={History}
              description="Cancelled bookings"
            />
          </dl>

          {/* Upcoming Appointments */}
          <section aria-labelledby="upcoming-heading" className="space-y-4">
            <SectionHeading
              icon={CalendarClock}
              title="Upcoming Appointments"
              description="Your scheduled consultations and pending bookings."
              count={upcoming.length}
              tone="green"
              headingId="upcoming-heading"
            />

            {upcoming.length === 0 ? (
              <DashboardEmptyState
                icon={CalendarClock}
                title="No upcoming appointments"
                description="Book a consultation with a verified specialist to see it listed here."
                className="min-h-[280px] bg-white"
                action={
                  <Button variant="outline" render={<Link href="/doctors" />}>
                    <Search className="size-4" />
                    Find a Doctor
                  </Button>
                }
              />
            ) : (
              <ul className="space-y-4">
                {upcoming.map((appointment) => (
                  <li key={appointment._id}>
                    <AppointmentListItem
                      appointment={appointment}
                      doctor={appointment.doctor ?? null}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Past Appointments */}
          {past.length > 0 && (
            <section aria-labelledby="past-heading" className="space-y-4">
              <SectionHeading
                icon={History}
                title="Past & Cancelled"
                description="Your previous consultations and cancelled bookings."
                count={past.length}
                tone="slate"
                headingId="past-heading"
              />

              <ul className="space-y-4">
                {past.map((appointment) => (
                  <li key={appointment._id}>
                    <AppointmentListItem
                      appointment={appointment}
                      doctor={appointment.doctor ?? null}
                      muted
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Footer Note */}
          <div className="flex items-start gap-3.5 rounded-2xl border border-line bg-gradient-to-r from-brand-soft to-surface/30 p-4 sm:p-5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand shadow-sm ring-1 ring-brand/10">
              <Activity className="size-5" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-ink">
                Your health matters
              </h3>
              <p className="mt-1 text-xs leading-5 text-ink-soft">
                Keep track of your appointments and complete pending payments
                to confirm your consultations.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* Summary Card */

function SummaryStat({
  label,
  value,
  tone,
  icon: Icon,
  description,
}: {
  label: string;
  value: number;
  tone: "slate" | "green" | "amber" | "red";
  icon: React.ElementType;
  description: string;
}) {
  const styles = {
    slate: {
      icon: "bg-brand-soft text-brand ring-brand/10",
      accent: "from-ink to-brand",
      glow: "bg-brand/10",
    },
    green: {
      icon: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
      accent: "from-emerald-600 to-emerald-400",
      glow: "bg-emerald-400/12",
    },
    amber: {
      icon: "bg-amber-50 text-amber-700 ring-amber-600/10",
      accent: "from-amber-500 to-amber-300",
      glow: "bg-amber-400/14",
    },
    red: {
      icon: "bg-red-50 text-red-600 ring-red-600/10",
      accent: "from-red-500 to-rose-300",
      glow: "bg-rose-400/12",
    },
  }[tone];

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-line hover:shadow-[0_2px_4px_rgba(22,48,63,0.04),0_24px_44px_-24px_rgba(25,63,91,0.38)]">
      <div
        className={`pointer-events-none absolute -top-12 -right-10 size-32 rounded-full opacity-70 blur-2xl ${styles.glow}`}
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <dt className="text-[12.5px] font-medium text-ink-soft">{label}</dt>
          <dd className="mt-3 text-[1.75rem] leading-none font-bold tracking-tight text-ink tabular-nums">
            {value.toString().padStart(2, "0")}
          </dd>
          <p className="mt-2 text-xs text-ink-muted">{description}</p>
        </div>

        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-105 ${styles.icon}`}
        >
          <Icon className="size-5" />
        </span>
      </div>

      <div
        className={`absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r opacity-80 ${styles.accent}`}
        aria-hidden="true"
      />
    </div>
  );
}

/* Section Heading */

function SectionHeading({
  icon: Icon,
  title,
  description,
  count,
  tone,
  headingId,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  count: number;
  tone: "green" | "slate";
  headingId: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3.5">
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset ${
            tone === "green"
              ? "bg-brand-soft text-brand ring-brand/10"
              : "bg-surface text-ink-soft ring-ink-soft/10"
          }`}
        >
          <Icon className="size-5" />
        </span>

        <div>
          <h2
            id={headingId}
            className="text-[16px] font-semibold tracking-tight text-ink sm:text-[17px]"
          >
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">{description}</p>
        </div>
      </div>

      <DashboardStatusBadge tone={tone === "green" ? "brand" : "neutral"}>
        {count} {count === 1 ? "Appointment" : "Appointments"}
      </DashboardStatusBadge>
    </div>
  );
}

/* Appointment Card */

function AppointmentListItem({
  appointment,
  doctor,
  muted = false,
}: {
  appointment: AppointmentRecord;
  doctor: AppointmentDoctorSummary | null;
  muted?: boolean;
}) {
  const isPaid =
    appointment.status === "Confirmed" && appointment.paymentStatus === "Paid";
  const isPending = appointment.status === "Pending";
  const isCancelled = appointment.status === "Cancelled";

  const doctorName = doctor?.name
    ? formatDoctorName(doctor.name)
    : "Doctor";

  const paidAmount =
    appointment.paidAmount ?? (isPaid ? appointment.fee : null);

  const paidAt = formatPaidAt(appointment.paidAt);
  const bookingReference = getBookingReference(appointment);

  const statusTone: DashboardStatusTone = isPaid
    ? "success"
    : isPending
      ? "warning"
      : isCancelled
        ? "danger"
        : "neutral";

  const paymentTone: DashboardStatusTone =
    appointment.paymentStatus === "Paid" ? "success" : "warning";

  const accentBar = isPaid
    ? "from-emerald-500 via-brand to-brand"
    : isPending
      ? "from-amber-400 to-amber-200"
      : isCancelled
        ? "from-red-400 to-rose-200"
        : "from-slate-300 to-slate-200";

  const doctorTile = isPaid
    ? "from-brand-soft to-line text-brand ring-brand/10"
    : isPending
      ? "from-amber-50 to-amber-100/60 text-amber-700 ring-amber-600/10"
      : isCancelled
        ? "from-red-50 to-rose-50 text-red-600 ring-red-600/10"
        : "from-surface to-line text-ink-soft ring-ink-soft/10";

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-line hover:shadow-[0_2px_4px_rgba(22,48,63,0.04),0_24px_44px_-24px_rgba(25,63,91,0.38)] ${
        muted ? "bg-surface/60" : ""
      }`}
    >
      {/* Top Accent */}
      <div
        className={`h-1 w-full bg-gradient-to-r ${accentBar}`}
        aria-hidden="true"
      />

      <div className="space-y-5 p-4 sm:p-6">
        {/* Doctor Information and Status */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            <div
              className={`flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ring-1 ring-inset ${doctorTile}`}
            >
              <Stethoscope className="size-5" />
            </div>

            <div className="min-w-0">
              <h3 className="truncate text-[15px] font-semibold tracking-tight text-ink sm:text-base">
                {doctorName}
              </h3>

              <p className="mt-1 truncate text-xs text-ink-muted">
                {[doctor?.specialization, doctor?.degree]
                  .filter(Boolean)
                  .join(" · ") || "Medical Consultation"}
              </p>

              <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-brand">
                <CheckCircle2 className="size-3.5" />
                CareSync Appointment
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 sm:justify-end">
            <DashboardStatusBadge
              tone={statusTone}
              icon={
                isPaid
                  ? CheckCircle2
                  : isPending
                    ? Clock3
                    : AlertCircle
              }
            >
              {appointment.status}
            </DashboardStatusBadge>

            <DashboardStatusBadge tone={paymentTone} icon={CreditCard}>
              {appointment.paymentStatus}
            </DashboardStatusBadge>
          </div>
        </div>

        {/* Appointment Details */}
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-line/70 bg-surface/50 p-4 sm:gap-5 lg:grid-cols-4">
          <DetailItem
            icon={CalendarDays}
            label="Appointment Date"
            value={formatShortAppointmentDate(appointment.date)}
          />

          <DetailItem
            icon={Clock3}
            label="Time Schedule"
            value={`${formatTime(appointment.startTime)} – ${formatTime(appointment.endTime)}`}
          />

          <DetailItem
            icon={appointment.mode === "online" ? Video : MapPin}
            label="Consultation Mode"
            value={getConsultationModeLabel(appointment.mode)}
          />

          <DetailItem
            icon={Wallet}
            label={isPaid ? "Amount Paid" : "Consultation Fee"}
            value={
              isPaid && paidAmount !== null
                ? formatCurrency(paidAmount)
                : formatCurrency(appointment.fee)
            }
          />
        </div>

        {/* Booking Reference and Payment Information */}
        <div className="flex flex-col gap-3 border-t border-line/70 pt-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <ReceiptText className="size-3.5 text-ink-muted" />
              Reference:
              <span className="font-mono font-semibold text-ink-soft">
                {bookingReference}
              </span>
            </span>

            {appointment.patientName && (
              <span>
                Patient:
                <span className="ml-1 font-semibold text-ink-soft">
                  {appointment.patientName}
                </span>
              </span>
            )}

            {isPaid && paidAt && (
              <span>
                Paid on{" "}
                <span className="font-medium text-ink-soft">{paidAt}</span>
              </span>
            )}
          </div>

          {isPaid && appointment.transactionId && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <CreditCard className="size-3.5 shrink-0 text-ink-muted" />
              Transaction ID:
              <span className="font-mono font-semibold break-all text-ink-soft">
                {appointment.transactionId}
              </span>
            </div>
          )}

          {isPending && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-700" />
              <p className="text-xs leading-5 text-amber-900">
                Payment for this booking has not been verified yet, so the
                appointment is not confirmed. Complete it from your open Stripe
                checkout page if it is still available; otherwise wait for the
                reservation hold to expire and book the slot again.
              </p>
            </div>
          )}

          {isCancelled && (
            <div className="flex items-start gap-2.5 rounded-xl border border-line bg-surface/60 p-3.5">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-ink-muted" />
              <p className="text-xs leading-5 text-ink-soft">
                This appointment was cancelled and is not confirmed. No verified
                payment is recorded for it.
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-line/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
            <ShieldCheck className="size-3.5" />
            Booking reference: {bookingReference}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            {isPaid && appointment.stripeSessionId && (
              <Button
                variant="outline"
                size="sm"
                render={
                  <Link
                    href={`/appointments/success?session_id=${encodeURIComponent(
                      appointment.stripeSessionId,
                    )}`}
                  />
                }
                className="h-9 rounded-xl px-3.5 text-xs"
              >
                <ReceiptText className="size-3.5" />
                View Receipt
              </Button>
            )}

            {appointment.doctorId && (
              <Button
                variant={isPaid ? "outline" : "default"}
                size="sm"
                render={<Link href={`/doctors/${appointment.doctorId}`} />}
                className="h-9 rounded-xl px-3.5 text-xs"
              >
                {isPending ? (
                  <>
                    <ArrowUpRight className="size-3.5" />
                    Return to Doctor
                  </>
                ) : (
                  <>
                    <CalendarDays className="size-3.5" />
                    Book Again
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/* Appointment Detail Item */

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.08em] text-ink-muted uppercase">
        <Icon className="size-3.5 shrink-0 text-brand" />
        <span className="truncate">{label}</span>
      </div>

      <p className="mt-2 text-[13px] leading-5 font-semibold break-words text-ink">
        {value}
      </p>
    </div>
  );
}
