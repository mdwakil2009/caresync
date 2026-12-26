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
} from "lucide-react";

import { Button } from "@/components/ui/button";
import DashboardEmptyState from "@/components/dashboard/shared/DashboardEmptyState";
import DashboardPageHeader from "@/components/dashboard/shared/DashboardPageHeader";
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
    <div className="space-y-5">
      <DashboardPageHeader
        title="My Appointments"
        description="Every consultation you have booked, past and upcoming."
        actions={
          <Button render={<Link href="/doctors" />}>
            <Search className="size-4" />
            Book appointment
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
          action={
            <Button render={<Link href="/doctors" />}>
              <Search className="size-4" />
              Find a Doctor
            </Button>
          }
        />
      ) : (
        <div className="space-y-5">
          {/* Summary */}
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <SummaryStat
              label="Total"
              value={appointments.length}
              tone="slate"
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
            />
            <SummaryStat
              label="Pending"
              value={
                appointments.filter(
                  (appointment) => appointment.status === "Pending",
                ).length
              }
              tone="amber"
            />
            <SummaryStat
              label="Cancelled"
              value={
                appointments.filter(
                  (appointment) => appointment.status === "Cancelled",
                ).length
              }
              tone="red"
            />
          </dl>

          {/* Upcoming & pending */}
          <section aria-labelledby="upcoming-heading" className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand-dark"
              >
                <CalendarClock className="size-[18px]" />
              </span>
              <div>
                <h2
                  id="upcoming-heading"
                  className="text-[15px] font-semibold tracking-tight text-slate-900"
                >
                  Upcoming &amp; Pending
                </h2>
                <p className="text-[12.5px] text-slate-500">
                  Scheduled consultations and bookings awaiting payment
                  confirmation.
                </p>
              </div>
            </div>

            {upcoming.length === 0 ? (
              <DashboardEmptyState
                icon={CalendarClock}
                title="No upcoming appointments"
                description="Book a consultation with a verified specialist to see it listed here."
                action={
                  <Button variant="outline" render={<Link href="/doctors" />}>
                    <Search className="size-4" />
                    Find a Doctor
                  </Button>
                }
              />
            ) : (
              <ul className="space-y-3">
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

          {/* Past & cancelled */}
          {past.length > 0 && (
            <section aria-labelledby="past-heading" className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex size-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500"
                >
                  <History className="size-[18px]" />
                </span>
                <div>
                  <h2
                    id="past-heading"
                    className="text-[15px] font-semibold tracking-tight text-slate-900"
                  >
                    Past &amp; Cancelled
                  </h2>
                  <p className="text-[12.5px] text-slate-500">
                    Earlier consultation slots and cancelled bookings.
                  </p>
                </div>
              </div>

              <ul className="space-y-3">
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
        </div>
      )}
    </div>
  );
}

function SummaryStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "slate" | "green" | "amber" | "red";
}) {
  const toneClass = {
    slate: "text-slate-900",
    green: "text-[#0D6046]",
    amber: "text-amber-700",
    red: "text-red-700",
  }[tone];

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5">
      <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
        {label}
      </dt>
      <dd className={`mt-1 text-2xl font-bold tabular-nums ${toneClass}`}>
        {value}
      </dd>
    </div>
  );
}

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

  const statusStyles = isPaid
    ? "bg-emerald-50 text-[#0D6046] ring-emerald-200"
    : isPending
      ? "bg-amber-50 text-amber-800 ring-amber-200"
      : isCancelled
        ? "bg-red-50 text-red-700 ring-red-200"
        : "bg-slate-100 text-slate-600 ring-slate-200";

  const paymentStyles =
    appointment.paymentStatus === "Paid"
      ? "bg-emerald-50 text-[#0D6046] ring-emerald-200"
      : "bg-amber-50 text-amber-800 ring-amber-200";

  return (
    <article
      className={`rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_8px_24px_-22px_rgba(15,23,42,0.45)] transition-colors hover:border-brand/30 ${
        muted ? "bg-slate-50/40" : ""
      }`}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          {/* Doctor + statuses */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex min-w-0 items-start gap-3">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand-dark"
              >
                <Stethoscope className="size-[18px]" />
              </span>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-slate-900">
                  {doctorName}
                </h3>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {[doctor?.specialization, doctor?.degree]
                    .filter(Boolean)
                    .join(" · ") || "Consultation"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${statusStyles}`}
              >
                {isPaid ? (
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                ) : isPending ? (
                  <Clock3 className="size-3.5" aria-hidden="true" />
                ) : (
                  <AlertCircle className="size-3.5" aria-hidden="true" />
                )}
                {appointment.status}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${paymentStyles}`}
              >
                <CreditCard className="size-3.5" aria-hidden="true" />
                Payment: {appointment.paymentStatus}
              </span>
            </div>
          </div>

          {/* Schedule */}
          <dl className="grid gap-x-5 gap-y-2.5 text-xs sm:grid-cols-2 xl:grid-cols-4">
            <div className="min-w-0">
              <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <CalendarDays className="size-3.5 text-brand" aria-hidden="true" />
                Date
              </dt>
              <dd className="mt-1 font-semibold text-slate-800">
                {formatShortAppointmentDate(appointment.date)}
              </dd>
            </div>

            <div className="min-w-0">
              <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <Clock3 className="size-3.5 text-brand" aria-hidden="true" />
                Time
              </dt>
              <dd className="mt-1 font-semibold text-slate-800">
                {formatTime(appointment.startTime)} –{" "}
                {formatTime(appointment.endTime)}
              </dd>
            </div>

            <div className="min-w-0">
              <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {appointment.mode === "online" ? (
                  <Video className="size-3.5 text-brand" aria-hidden="true" />
                ) : (
                  <MapPin className="size-3.5 text-brand" aria-hidden="true" />
                )}
                Mode
              </dt>
              <dd className="mt-1 font-semibold text-slate-800">
                {getConsultationModeLabel(appointment.mode)}
              </dd>
            </div>

            <div className="min-w-0">
              <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <Wallet className="size-3.5 text-brand" aria-hidden="true" />
                {isPaid ? "Amount Paid" : "Consultation Fee"}
              </dt>
              <dd className="mt-1 font-semibold text-slate-800">
                {isPaid && paidAmount !== null
                  ? formatCurrency(paidAmount)
                  : formatCurrency(appointment.fee)}
              </dd>
            </div>
          </dl>

          {/* Reference / notes */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ReceiptText className="size-3.5 text-slate-400" aria-hidden="true" />
              Ref:{" "}
              <span className="font-mono font-semibold text-slate-700">
                {bookingReference}
              </span>
            </span>

            {appointment.patientName && (
              <span>
                Patient:{" "}
                <span className="font-semibold text-slate-700">
                  {appointment.patientName}
                </span>
              </span>
            )}

            {isPaid && paidAt && <span>Paid on {paidAt}</span>}

            {isPaid && appointment.transactionId && (
              <span className="break-all">
                Transaction:{" "}
                <span className="font-mono font-semibold text-slate-700">
                  {appointment.transactionId}
                </span>
              </span>
            )}
          </div>

          {isPending && (
            <p className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] leading-5 text-amber-900">
              Payment for this booking has not been verified yet, so the
              appointment is not confirmed. Complete it from your open Stripe
              checkout page if it is still available; otherwise wait for the
              reservation hold to expire and book the slot again.
            </p>
          )}

          {isCancelled && (
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-600">
              This appointment was cancelled and is not confirmed. No verified
              payment is recorded for it.
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex shrink-0 flex-wrap items-center gap-2 lg:flex-col lg:items-stretch">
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
            >
              {isCancelled ? (
                <>
                  <CalendarDays className="size-3.5" />
                  Book Again
                </>
              ) : isPending ? (
                <>
                  <CreditCard className="size-3.5" />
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
    </article>
  );
}
