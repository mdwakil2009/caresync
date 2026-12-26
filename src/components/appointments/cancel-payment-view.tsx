"use client";

import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  Loader2,
  LogIn,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import AppointmentSummaryCard from "@/components/appointments/appointment-summary-card";
import PaymentPageShell, {
  PaymentBrandBar,
} from "@/components/appointments/payment-page-shell";
import { cancelPatientAppointment } from "@/lib/actions/dashboard/operator.action";
import {
  formatCurrency,
  formatDoctorName,
  formatPaidAt,
  getBookingReference,
} from "@/lib/appointments/format";
import type {
  AppointmentDoctorSummary,
  AppointmentRecord,
} from "@/types/appointments";

type CancelOutcome =
  | { status: "loading" }
  | { status: "invalid" }
  | {
      status: "cancelled";
      code: string;
      message: string;
      appointment: AppointmentRecord | null;
      doctor: AppointmentDoctorSummary | null;
    }
  | {
      status: "already-paid";
      message: string;
      appointment: AppointmentRecord | null;
      doctor: AppointmentDoctorSummary | null;
    }
  | {
      status: "processing";
      message: string;
      appointment: AppointmentRecord | null;
      doctor: AppointmentDoctorSummary | null;
    }
  | {
      status: "not-found";
      message: string;
      appointment: AppointmentRecord | null;
      doctor: AppointmentDoctorSummary | null;
    }
  | { status: "unauthorized"; message: string }
  | { status: "error"; message: string };

type HeroTone = "success" | "rose" | "amber" | "slate";

const primaryButton =
  "inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#0D6046] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#094D38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto";

const secondaryButton =
  "inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#193F5B]/15 bg-white px-4 py-2.5 text-xs font-bold text-[#193F5B] transition-colors hover:border-[#378A88]/50 hover:bg-[#F4F8F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] focus-visible:ring-offset-2 sm:w-auto";

const textLink =
  "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-[#378A88] transition-colors hover:text-[#0D6046] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] focus-visible:ring-offset-2";

export default function CancelPaymentView({
  appointmentId,
}: {
  appointmentId: string | null;
}) {
  const [outcome, setOutcome] = useState<CancelOutcome>(
    appointmentId ? { status: "loading" } : { status: "invalid" },
  );

  const hasStartedRef = useRef(false);

  const runCancellation = useCallback(
    async (showLoading = true) => {
      if (!appointmentId) {
        setOutcome({ status: "invalid" });
        return;
      }

      if (showLoading) {
        setOutcome({ status: "loading" });
      }

      try {
        const result = await cancelPatientAppointment(appointmentId);
        const appointment = result.appointment ?? null;
        const doctor = result.doctor ?? appointment?.doctor ?? null;

        if (result.success) {
          setOutcome({
            status: "cancelled",
            code: result.code || "CANCELLED",
            message:
              result.message ||
              "Your appointment has been cancelled and the reserved slot has been released.",
            appointment,
            doctor,
          });
          return;
        }

        const code = result.code || "ERROR";
        const message =
          result.message ||
          "We couldn't update this appointment right now.";

        if (code === "ALREADY_PAID") {
          setOutcome({ status: "already-paid", message, appointment, doctor });
          return;
        }

        if (code === "PAYMENT_PROCESSING") {
          setOutcome({ status: "processing", message, appointment, doctor });
          return;
        }

        if (code === "UNAUTHORIZED") {
          setOutcome({ status: "unauthorized", message });
          return;
        }

        if (code === "NOT_FOUND" || code === "INVALID_APPOINTMENT") {
          setOutcome({ status: "not-found", message, appointment, doctor });
          return;
        }

        setOutcome({ status: "error", message });
      } catch {
        setOutcome({
          status: "error",
          message:
            "We couldn't verify your payment status. Please try again.",
        });
      }
    },
    [appointmentId],
  );

  useEffect(() => {
    if (!appointmentId || hasStartedRef.current) return;

    hasStartedRef.current = true;
    void runCancellation(false);
  }, [appointmentId, runCancellation]);

  const retry = () => {
    void runCancellation(true);
  };

  if (outcome.status === "loading") {
    return (
      <PaymentPageShell>
        <ResultCard>
          <PaymentBrandBar label="Secure payment verification" />

          <div className="px-5 py-8 text-center sm:px-7 sm:py-10">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#EAF4F2] text-[#378A88]">
              <Loader2 size={26} className="animate-spin" />
            </span>

            <span className="mt-3 inline-flex items-center rounded-full bg-[#EAF4F2] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#378A88]">
              Secure Payment Verification
            </span>

            <h1 className="mt-2.5 text-lg font-bold tracking-tight text-[#193F5B] sm:text-xl">
              Checking your payment
            </h1>

            <p className="mx-auto mt-1.5 max-w-sm text-xs leading-5 text-[#526476]">
              Please wait while we verify your payment and update your
              appointment securely.
            </p>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#378A88]">
              <ShieldCheck size={13} aria-hidden="true" />
              Secure verification with CareSync
            </div>
          </div>
        </ResultCard>
      </PaymentPageShell>
    );
  }

  if (outcome.status === "cancelled") {
    const { appointment, doctor } = outcome;

    const doctorId = appointment?.doctorId ?? doctor?.id ?? null;

    const doctorName = doctor?.name
      ? formatDoctorName(doctor.name)
      : appointment?.doctor?.name
        ? formatDoctorName(appointment.doctor.name)
        : null;

    const isAlreadyCancelled = outcome.code === "ALREADY_CANCELLED";

    const heading = isAlreadyCancelled
      ? "Appointment already cancelled"
      : "Payment was not completed";

    const description = isAlreadyCancelled
      ? "This appointment was already cancelled. Its reserved slot has been released."
      : `Your payment${doctorName ? ` for ${doctorName}` : ""} was not completed. The appointment has been cancelled and the slot released.`;

    return (
      <PaymentPageShell>
        <ResultCard>
          <PaymentBrandBar label="Cancellation status" />

          <CancelHero
            tone="rose"
            icon={<XCircle size={20} />}
            eyebrow="Payment Not Completed"
            title={heading}
            description={description}
          />

          <CardBody>
            <StatusNotice>
              This booking is <strong>not paid</strong> and{" "}
              <strong>not confirmed</strong>. You can choose another available
              slot to book again.
            </StatusNotice>

            {appointment ? (
              <AppointmentSummaryCard
                appointment={appointment}
                doctor={doctor}
                title="Cancelled Appointment"
                description="Your appointment details"
                showPaymentDetails
                showBookingReference
              />
            ) : (
              <MessageBox>{outcome.message}</MessageBox>
            )}

            <p className="text-[10px] leading-4 text-[#71817E]">
              If you notice a charge on your statement, please contact CareSync
              support with your booking reference.
            </p>
          </CardBody>

          <CardActions>
            {doctorId && (
              <Link href={`/doctors/${doctorId}`} className={primaryButton}>
                <CalendarDays size={15} aria-hidden="true" />
                Book Another Slot
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            )}

            <Link href="/dashboard" className={secondaryButton}>
              <LayoutDashboard size={15} aria-hidden="true" />
              Dashboard
            </Link>

            <Link href="/doctors" className={textLink}>
              Browse Doctors
            </Link>
          </CardActions>
        </ResultCard>
      </PaymentPageShell>
    );
  }

  if (outcome.status === "already-paid") {
    const { appointment, doctor } = outcome;

    const doctorName = doctor?.name ? formatDoctorName(doctor.name) : null;
    const isPaid = appointment?.paymentStatus === "Paid";

    const paidAmount =
      appointment?.paidAmount ??
      (appointment && isPaid ? appointment.fee : null);

    const paidAt = formatPaidAt(appointment?.paidAt);

    const subject = doctorName
      ? `Your consultation with ${doctorName}`
      : "This appointment";

    const heroDescription = !appointment
      ? outcome.message
      : isPaid
        ? `${subject} has already been paid and confirmed. No cancellation was made.`
        : appointment.status === "Confirmed"
          ? `${subject} is already confirmed and cannot be cancelled.`
          : `${subject} has a paid or confirmed payment record and cannot be cancelled.`;

    return (
      <PaymentPageShell>
        <ResultCard>
          <PaymentBrandBar label="Cancellation protected" />

          <CancelHero
            tone="success"
            icon={<CheckCircle2 size={20} />}
            eyebrow="Appointment Protected"
            title="Your appointment is still confirmed"
            description={heroDescription}
          />

          <CardBody>
            {appointment ? (
              <>
                <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3.5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-emerald-700">
                      {isPaid ? "Amount Paid" : "Payment Status"}
                    </p>

                    <p className="mt-0.5 text-xl font-extrabold tabular-nums text-[#193F5B]">
                      {isPaid
                        ? formatCurrency(paidAmount)
                        : appointment.paymentStatus || "Unpaid"}
                    </p>

                    <p className="mt-0.5 text-[11px] text-[#71817E]">
                      {isPaid
                        ? `Paid via Stripe${paidAt ? ` · ${paidAt}` : ""}`
                        : "No verified payment is recorded"}
                    </p>
                  </div>

                  <span
                    className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                      isPaid
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    <CheckCircle2 size={12} aria-hidden="true" />
                    {isPaid ? "Payment Paid" : "Payment Unpaid"}
                  </span>
                </div>

                <dl className="grid gap-3 rounded-xl border border-[#193F5B]/10 bg-white p-3.5 sm:grid-cols-2">
                  <div className="min-w-0">
                    <dt className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#71817E]">
                      Transaction ID
                    </dt>
                    <dd className="mt-0.5 break-all font-mono text-xs font-semibold text-[#193F5B]">
                      {appointment.transactionId || "Not provided by Stripe"}
                    </dd>
                  </div>

                  <div className="min-w-0">
                    <dt className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#71817E]">
                      Booking Reference
                    </dt>
                    <dd className="mt-0.5 break-all font-mono text-xs font-semibold text-[#193F5B]">
                      {getBookingReference(appointment)}
                    </dd>
                  </div>
                </dl>

                <AppointmentSummaryCard
                  appointment={appointment}
                  doctor={doctor}
                  title="Confirmed Appointment"
                  description="Your booking details"
                  showPaymentDetails
                  showBookingReference={false}
                />
              </>
            ) : (
              <MessageBox>{outcome.message}</MessageBox>
            )}
          </CardBody>

          <CardActions>
            <Link
              href="/dashboard/patient/appointments"
              className={primaryButton}
            >
              <CalendarDays size={15} aria-hidden="true" />
              My Appointments
              <ArrowRight size={14} aria-hidden="true" />
            </Link>

            <Link href="/dashboard" className={secondaryButton}>
              <LayoutDashboard size={15} aria-hidden="true" />
              Dashboard
            </Link>

            {appointment?.stripeSessionId && (
              <Link
                href={`/appointments/success?session_id=${encodeURIComponent(
                  appointment.stripeSessionId,
                )}`}
                className={textLink}
              >
                Payment Confirmation
              </Link>
            )}
          </CardActions>
        </ResultCard>
      </PaymentPageShell>
    );
  }

  if (outcome.status === "processing") {
    const { appointment, doctor } = outcome;

    return (
      <PaymentPageShell>
        <ResultCard>
          <PaymentBrandBar label="Payment processing" />

          <CancelHero
            tone="amber"
            icon={<Clock3 size={20} />}
            eyebrow="Payment Processing"
            title="Your payment is being processed"
            description={
              outcome.message ||
              "Your appointment cannot be cancelled while payment verification is in progress."
            }
          />

          <CardBody>
            {appointment && (
              <AppointmentSummaryCard
                appointment={appointment}
                doctor={doctor}
                title="Appointment Summary"
                description="Waiting for final payment confirmation"
                showPaymentDetails
                showBookingReference={false}
              />
            )}

            <StatusNotice>
              No cancellation was made. Please check your appointment status
              again shortly.
            </StatusNotice>
          </CardBody>

          <CardActions>
            <Link
              href="/dashboard/patient/appointments"
              className={primaryButton}
            >
              <CalendarDays size={15} aria-hidden="true" />
              My Appointments
            </Link>

            <button type="button" onClick={retry} className={secondaryButton}>
              <RefreshCw size={14} aria-hidden="true" />
              Check Again
            </button>

            <Link href="/dashboard" className={textLink}>
              Dashboard
            </Link>
          </CardActions>
        </ResultCard>
      </PaymentPageShell>
    );
  }

  if (outcome.status === "unauthorized") {
    return (
      <PaymentPageShell>
        <ResultCard>
          <PaymentBrandBar label="Sign in required" />

          <CancelHero
            tone="amber"
            icon={<LogIn size={20} />}
            eyebrow="Sign In Required"
            title="Please sign in to continue"
            description={
              outcome.message ||
              "Sign in with the patient account used for this booking to verify its payment status."
            }
          />

          <CardBody>
            <MessageBox>
              We did not change your appointment because we couldn&apos;t verify
              your account. Please sign in and open the cancellation link
              again.
            </MessageBox>
          </CardBody>

          <CardActions>
            <Link href="/login" className={primaryButton}>
              <LogIn size={15} aria-hidden="true" />
              Sign In
              <ArrowRight size={14} aria-hidden="true" />
            </Link>

            <Link href="/doctors" className={secondaryButton}>
              <Search size={15} aria-hidden="true" />
              Browse Doctors
            </Link>
          </CardActions>
        </ResultCard>
      </PaymentPageShell>
    );
  }

  if (outcome.status === "not-found" || outcome.status === "invalid") {
    return (
      <PaymentPageShell>
        <ResultCard>
          <PaymentBrandBar label="Appointment lookup" />

          <CancelHero
            tone="slate"
            icon={<Search size={20} />}
            eyebrow="Appointment Not Found"
            title="We couldn't find this appointment"
            description={
              outcome.status === "not-found"
                ? outcome.message
                : "A valid appointment reference is required to check payment status."
            }
          />

          <CardBody>
            <MessageBox>
              No appointment or payment status was changed. Open My
              Appointments to view your bookings.
            </MessageBox>
          </CardBody>

          <CardActions>
            <Link
              href="/dashboard/patient/appointments"
              className={primaryButton}
            >
              <CalendarDays size={15} aria-hidden="true" />
              My Appointments
            </Link>

            <Link href="/doctors" className={secondaryButton}>
              <Search size={15} aria-hidden="true" />
              Browse Doctors
            </Link>
          </CardActions>
        </ResultCard>
      </PaymentPageShell>
    );
  }

  return (
    <PaymentPageShell>
      <ResultCard>
        <PaymentBrandBar label="Status unavailable" />

        <CancelHero
          tone="rose"
          icon={<AlertCircle size={20} />}
          eyebrow="Status Unavailable"
          title="Unable to verify your payment"
          description={
            outcome.message ||
            "We couldn't verify your payment status at the moment."
          }
        />

        <CardBody>
          <StatusNotice>
            We did not cancel your appointment because the payment status could
            not be verified. Please try again.
          </StatusNotice>
        </CardBody>

        <CardActions>
          <button type="button" onClick={retry} className={primaryButton}>
            <RefreshCw size={14} aria-hidden="true" />
            Try Again
          </button>

          <Link href="/dashboard" className={secondaryButton}>
            <LayoutDashboard size={15} aria-hidden="true" />
            Dashboard
          </Link>

          <Link href="/dashboard/patient/appointments" className={textLink}>
            My Appointments
          </Link>
        </CardActions>
      </ResultCard>
    </PaymentPageShell>
  );
}

function ResultCard({ children }: { children: ReactNode }) {
  return (
    <article className="flex max-h-[calc(100dvh-1.5rem)] w-full flex-col overflow-hidden rounded-2xl border border-[#193F5B]/10 bg-white shadow-[0_20px_50px_-32px_rgba(16,42,67,0.4)] sm:max-h-[calc(100dvh-3rem)]">
      {children}
    </article>
  );
}

function CardBody({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-3.5 [scrollbar-color:#C8D6D3_transparent] [scrollbar-width:thin] sm:px-5 sm:py-4">
      {children}
    </div>
  );
}

function CardActions({ children }: { children: ReactNode }) {
  return (
    <div className="flex shrink-0 flex-col gap-2 border-t border-[#193F5B]/10 bg-[#FAFCFC] px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:px-5">
      {children}
    </div>
  );
}

function StatusNotice({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] leading-5 text-amber-900">
      <AlertCircle size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

function MessageBox({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-[#193F5B]/10 bg-[#F7F9FA] px-3 py-2.5 text-[11px] leading-5 text-[#526476]">
      {children}
    </div>
  );
}

function CancelHero({
  tone,
  icon,
  eyebrow,
  title,
  description,
}: {
  tone: HeroTone;
  icon: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
}) {
  const styles = {
    success: {
      wrap: "border-[#CFE5DC] bg-[#EFF5F2]",
      icon: "bg-[#DCEFE7] text-[#0D6046]",
      eyebrow: "text-[#0D6046]",
    },
    rose: {
      wrap: "border-rose-200/80 bg-rose-50/80",
      icon: "bg-rose-100 text-rose-700",
      eyebrow: "text-rose-700",
    },
    amber: {
      wrap: "border-amber-200/80 bg-amber-50/80",
      icon: "bg-amber-100 text-amber-700",
      eyebrow: "text-amber-700",
    },
    slate: {
      wrap: "border-[#193F5B]/10 bg-[#F4F7F8]",
      icon: "bg-white text-[#378A88]",
      eyebrow: "text-[#52706D]",
    },
  };

  const current = styles[tone];

  return (
    <div
      className={`flex shrink-0 items-start gap-3 border-b px-4 py-3 sm:px-5 sm:py-3.5 ${current.wrap}`}
    >
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${current.icon}`}
      >
        {icon}
      </span>

      <div className="min-w-0">
        <p
          className={`text-[9px] font-bold uppercase tracking-[0.14em] ${current.eyebrow}`}
        >
          {eyebrow}
        </p>
        <h1 className="mt-0.5 text-lg font-bold leading-snug tracking-tight text-[#193F5B] sm:text-xl">
          {title}
        </h1>
        <p className="mt-0.5 text-[11px] leading-5 text-[#526476] sm:text-xs">
          {description}
        </p>
      </div>
    </div>
  );
}
