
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
    <div className="space-y-7 pb-6">
      <DashboardPageHeader
        title="My Appointments"
        description="Manage your consultations and keep track of your healthcare journey."
        actions={
          <Button
            render={<Link href="/doctors" />}
            className="h-10 rounded-xl bg-[#0D6046] px-5 font-semibold text-white shadow-sm hover:bg-[#094D38]"
          >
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
        <div className="space-y-8">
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
            />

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
          <div className="flex items-start gap-3 rounded-2xl border border-[#D8EAE3] bg-[#F3F9F6] p-4">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#0D6046]">
              <Activity className="size-4" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-[#164B38]">
                Your health matters
              </h3>
              <p className="mt-1 text-xs leading-5 text-[#527568]">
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
      icon: "bg-slate-100 text-slate-600",
      number: "text-slate-900",
      accent: "bg-slate-400",
    },
    green: {
      icon: "bg-emerald-50 text-[#0D6046]",
      number: "text-[#0D6046]",
      accent: "bg-[#0D6046]",
    },
    amber: {
      icon: "bg-amber-50 text-amber-700",
      number: "text-amber-700",
      accent: "bg-amber-500",
    },
    red: {
      icon: "bg-red-50 text-red-600",
      number: "text-red-600",
      accent: "bg-red-500",
    },
  }[tone];

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_-12px_rgba(15,23,42,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(15,23,42,0.18)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <dt className="text-xs font-semibold text-slate-500">
            {label}
          </dt>
          <dd className={`mt-3 text-3xl font-bold tracking-tight ${styles.number}`}>
            {value.toString().padStart(2, "0")}
          </dd>
          <p className="mt-1.5 text-[11px] text-slate-400">
            {description}
          </p>
        </div>

        <span className={`flex size-11 items-center justify-center rounded-xl ${styles.icon}`}>
          <Icon className="size-5" />
        </span>
      </div>

      <div className={`absolute bottom-0 left-0 h-[3px] w-full ${styles.accent} opacity-70`} />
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
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  count: number;
  tone: "green" | "slate";
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
            tone === "green"
              ? "bg-[#EAF5EF] text-[#0D6046]"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          <Icon className="size-5" />
        </span>

        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
        {count} {count === 1 ? "Appointment" : "Appointments"}
      </span>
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

  const statusStyles = isPaid
    ? "bg-emerald-50 text-[#0D6046] border-emerald-200"
    : isPending
      ? "bg-amber-50 text-amber-800 border-amber-200"
      : isCancelled
        ? "bg-red-50 text-red-700 border-red-200"
        : "bg-slate-100 text-slate-600 border-slate-200";

  const paymentStyles =
    appointment.paymentStatus === "Paid"
      ? "bg-emerald-50 text-[#0D6046] border-emerald-200"
      : "bg-amber-50 text-amber-800 border-amber-200";

  return (
    <article
      className={`group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_5px_24px_-16px_rgba(15,23,42,0.18)] transition-all duration-200 hover:border-[#B8D9CA] hover:shadow-[0_12px_30px_-16px_rgba(15,23,42,0.2)] ${
        muted ? "bg-slate-50/50" : ""
      }`}
    >
      {/* Top Accent */}
      <div
        className={`h-1 w-full ${
          isPaid
            ? "bg-[#0D6046]"
            : isPending
              ? "bg-amber-400"
              : isCancelled
                ? "bg-red-400"
                : "bg-slate-300"
        }`}
      />

      <div className="space-y-5 p-4 sm:p-5">
        {/* Doctor Information and Status */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF5EF] text-[#0D6046]">
              <Stethoscope className="size-5" />
            </div>

            <div className="min-w-0">
              <h3 className="truncate text-[15px] font-bold text-slate-900">
                {doctorName}
              </h3>

              <p className="mt-1 truncate text-xs text-slate-500">
                {[doctor?.specialization, doctor?.degree]
                  .filter(Boolean)
                  .join(" · ") || "Medical Consultation"}
              </p>

              <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-medium text-[#0D6046]">
                <CheckCircle2 className="size-3" />
                CareSync Appointment
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 sm:justify-end">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${statusStyles}`}
            >
              {isPaid ? (
                <CheckCircle2 className="size-3.5" />
              ) : isPending ? (
                <Clock3 className="size-3.5" />
              ) : (
                <AlertCircle className="size-3.5" />
              )}
              {appointment.status}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${paymentStyles}`}
            >
              <CreditCard className="size-3.5" />
              {appointment.paymentStatus}
            </span>
          </div>
        </div>

        {/* Appointment Details */}
        <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50/80 p-3 sm:grid-cols-4 sm:p-4">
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
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ReceiptText className="size-3.5 text-slate-400" />
              Reference:
              <span className="font-mono font-semibold text-slate-700">
                {bookingReference}
              </span>
            </span>

            {appointment.patientName && (
              <span>
                Patient:
                <span className="ml-1 font-semibold text-slate-700">
                  {appointment.patientName}
                </span>
              </span>
            )}

            {isPaid && paidAt && (
              <span>
                Paid on{" "}
                <span className="font-medium text-slate-700">{paidAt}</span>
              </span>
            )}
          </div>

          {isPaid && appointment.transactionId && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
              <CreditCard className="size-3.5 shrink-0 text-slate-400" />
              Transaction ID:
              <span className="break-all font-mono font-semibold text-slate-700">
                {appointment.transactionId}
              </span>
            </div>
          )}

          {isPending && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-700" />
              <p className="text-[11px] leading-5 text-amber-900">
                Payment for this booking has not been verified yet, so the
                appointment is not confirmed. Complete it from your open Stripe
                checkout page if it is still available; otherwise wait for the
                reservation hold to expire and book the slot again.
              </p>
            </div>
          )}

          {isCancelled && (
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-slate-500" />
              <p className="text-[11px] leading-5 text-slate-600">
                This appointment was cancelled and is not confirmed. No verified
                payment is recorded for it.
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[10px] font-medium text-slate-400">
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
                className="h-9 rounded-lg border-slate-200 px-3 text-xs font-semibold hover:border-[#0D6046] hover:text-[#0D6046]"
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
                className={
                  isPaid
                    ? "h-9 rounded-lg border-[#0D6046] px-3 text-xs font-semibold text-[#0D6046] hover:bg-[#EAF5EF]"
                    : "h-9 rounded-lg bg-[#0D6046] px-3 text-xs font-semibold text-white hover:bg-[#094D38]"
                }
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
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
        <Icon className="size-3.5 shrink-0 text-[#0D6046]" />
        <span className="truncate">{label}</span>
      </div>

      <p className="mt-2 break-words text-xs font-bold leading-5 text-slate-800">
        {value}
      </p>
    </div>
  );
}
