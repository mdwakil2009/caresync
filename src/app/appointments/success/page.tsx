import type { ReactNode } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  LogIn,
  ReceiptText,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import AppointmentSummaryCard from "@/components/appointments/appointment-summary-card";
import PaymentPageShell, {
  PaymentBrandBar,
} from "@/components/appointments/payment-page-shell";
import PaymentVerificationPoller from "@/components/appointments/payment-verification-poller";
import { getCheckoutAppointment } from "@/lib/actions/dashboard/operator.action";
import {
  formatCurrency,
  formatDoctorName,
  formatPaidAt,
  getBookingReference,
} from "@/lib/appointments/format";

export const instant = false;

type Props = {
  searchParams: Promise<{ session_id?: string | string[] }>;
};

type HeroTone = "success" | "amber" | "red" | "slate";

const primaryButton =
  "inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#0D6046] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#094D38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] focus-visible:ring-offset-2 sm:w-auto";

const secondaryButton =
  "inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#193F5B]/15 bg-white px-4 py-2.5 text-xs font-bold text-[#193F5B] transition-colors hover:border-[#378A88]/50 hover:bg-[#F4F8F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] focus-visible:ring-offset-2 sm:w-auto";

const textLink =
  "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-[#378A88] transition-colors hover:text-[#0D6046] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] focus-visible:ring-offset-2";

export default async function AppointmentSuccessPage({ searchParams }: Props) {
  const resolvedSearchParams = await searchParams;
  const rawSessionId = resolvedSearchParams?.session_id;
  const sessionId =
    (Array.isArray(rawSessionId) ? rawSessionId[0] : rawSessionId)
      ?.trim()
      .slice(0, 200) || null;

  if (!sessionId) {
    return (
      <PaymentPageShell>
        <ResultCard>
          <PaymentBrandBar />

          <StatusHeader
            tone="slate"
            icon={<Search size={20} aria-hidden="true" />}
            eyebrow="Payment verification"
            title="Payment reference missing"
            description="We couldn't find a payment reference to verify. If you completed a payment, open My Appointments to check the real status of your booking."
          />

          <CardBody>
            <p className="text-[11px] leading-5 text-[#71817E]">
              Only your patient account can reveal the verified status of a
              booking. Nothing was changed on this page.
            </p>
          </CardBody>

          <CardActions>
            <Link
              href="/dashboard/patient/appointments"
              className={primaryButton}
            >
              <CalendarDays size={15} aria-hidden="true" />
              View My Appointments
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/dashboard" className={secondaryButton}>
              <LayoutDashboard size={15} aria-hidden="true" />
              Back to Dashboard
            </Link>
            <Link href="/doctors" className={textLink}>
              Browse Doctors
            </Link>
          </CardActions>
        </ResultCard>
      </PaymentPageShell>
    );
  }

  const result = await getCheckoutAppointment(sessionId);
  const retryHref = `/appointments/success?session_id=${encodeURIComponent(
    sessionId,
  )}`;

  // Never trust the URL alone: only a backend-verified result can show success.
  if (!result.success || !result.appointment) {
    const code = result.code || "ERROR";

    if (code === "UNAUTHORIZED") {
      return (
        <PaymentPageShell>
          <ResultCard>
            <PaymentBrandBar />

            <StatusHeader
              tone="amber"
              icon={<LogIn size={20} aria-hidden="true" />}
              eyebrow="Verification needed"
              title="Sign in to verify this payment"
              description={
                result.message ||
                "Sign in with the patient account used for booking to check this payment and view its appointment."
              }
            />

            <CardBody>
              <p className="text-[11px] leading-5 text-[#71817E]">
                If you paid from a different account, sign in with that account
                and open this page again from your payment confirmation.
              </p>
            </CardBody>

            <CardActions>
              <Link href="/login" className={primaryButton}>
                <LogIn size={15} aria-hidden="true" />
                Sign In
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link href="/doctors" className={secondaryButton}>
                <Search size={15} aria-hidden="true" />
                Back to Doctors
              </Link>
            </CardActions>
          </ResultCard>
        </PaymentPageShell>
      );
    }

    if (code === "NOT_FOUND" || code === "INVALID_SESSION") {
      return (
        <PaymentPageShell>
          <ResultCard>
            <PaymentBrandBar />

            <StatusHeader
              tone="slate"
              icon={<Search size={20} aria-hidden="true" />}
              eyebrow="Payment not found"
              title="We couldn't find this payment record"
              description={
                result.message ||
                "No booking is linked to this payment reference for your account. If you believe you were charged, contact CareSync support with your Stripe receipt."
              }
            />

            <CardBody>
              <p className="text-[11px] leading-5 text-[#71817E]">
                No payment confirmation is shown here because none could be
                verified for this reference.
              </p>
            </CardBody>

            <CardActions>
              <Link
                href="/dashboard/patient/appointments"
                className={primaryButton}
              >
                <CalendarDays size={15} aria-hidden="true" />
                View My Appointments
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link href="/dashboard" className={secondaryButton}>
                <LayoutDashboard size={15} aria-hidden="true" />
                Back to Dashboard
              </Link>
              <Link href="/doctors" className={textLink}>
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
          <PaymentBrandBar />

          <StatusHeader
            tone="red"
            icon={<AlertCircle size={20} aria-hidden="true" />}
            eyebrow="Verification unavailable"
            title="We couldn't verify your payment right now"
            description={
              result.message ||
              "The payment status could not be checked at the moment. Please try again."
            }
          />

          <CardBody>
            <p className="text-[11px] leading-5 text-[#71817E]">
              If you completed a payment, it is not lost. Try verifying again in
              a moment or check My Appointments for its latest status.
            </p>
          </CardBody>

          <CardActions>
            <a href={retryHref} className={primaryButton}>
              <RefreshCw size={15} aria-hidden="true" />
              Try Again
            </a>
            <Link href="/dashboard" className={secondaryButton}>
              <LayoutDashboard size={15} aria-hidden="true" />
              Back to Dashboard
            </Link>
            <Link
              href="/dashboard/patient/appointments"
              className={textLink}
            >
              View My Appointments
            </Link>
          </CardActions>
        </ResultCard>
      </PaymentPageShell>
    );
  }

  const appointment = result.appointment;
  const doctor = result.doctor ?? appointment.doctor ?? null;
  const isPaid =
    appointment.paymentStatus === "Paid" &&
    appointment.status === "Confirmed";
  const isCancelled = appointment.status === "Cancelled";

  const verifiedDoctorName = doctor?.name
    ? formatDoctorName(doctor.name)
    : "your doctor";

  // Payment is confirmed by the backend (and Stripe), not by URL parameters.
  if (isPaid) {
    const paidAmount = appointment.paidAmount ?? appointment.fee;
    const paidAt = formatPaidAt(appointment.paidAt);

    return (
      <PaymentPageShell>
        <ResultCard>
          <PaymentBrandBar />

          <StatusHeader
            tone="success"
            icon={<CheckCircle2 size={22} aria-hidden="true" />}
            eyebrow="Payment Successful · Verified by CareSync"
            title="Your appointment is confirmed"
            description={`Your payment was verified on our server and your consultation with ${verifiedDoctorName} is booked.`}
          />

          <CardBody>
            {/* Payment outcome */}
            <div className="grid gap-3 rounded-xl border border-[#CFE5DC] bg-[#F1F8F5] p-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#527F70]">
                  Amount Paid
                </p>
                <p className="mt-0.5 text-2xl font-extrabold tracking-tight tabular-nums text-[#193F5B]">
                  {formatCurrency(paidAmount)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#71817E]">
                  Paid securely via Stripe
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:flex-col sm:items-end">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-[#0D6046]">
                  <BadgeCheck size={13} aria-hidden="true" />
                  Payment Status: Paid
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-[#193F5B] ring-1 ring-[#CFE5DC]">
                  <ShieldCheck
                    size={12}
                    aria-hidden="true"
                    className="text-[#378A88]"
                  />
                  Server verified
                </span>
              </div>
            </div>

            {/* Transaction identifiers */}
            <dl className="grid gap-3 rounded-xl border border-[#193F5B]/10 bg-white p-3.5 sm:grid-cols-3">
              <TransactionTile
                label="Transaction ID"
                value={appointment.transactionId || "Not provided by Stripe"}
                mono
              />
              <TransactionTile
                label="Booking Reference"
                value={getBookingReference(appointment)}
                mono
              />
              <TransactionTile
                label="Paid On"
                value={paidAt || "Confirmed just now"}
              />
            </dl>

            <AppointmentSummaryCard
              appointment={appointment}
              doctor={doctor}
              title="Appointment Details"
              description="Your confirmed consultation with the doctor"
              showPaymentDetails={false}
              showBookingReference={false}
            />

            <p className="text-[10px] leading-4 text-[#71817E]">
              Please keep your booking reference for any communication with
              CareSync support.
            </p>
          </CardBody>

          <CardActions>
            <Link
              href="/dashboard/patient/appointments"
              className={primaryButton}
            >
              <CalendarDays size={15} aria-hidden="true" />
              View My Appointments
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/dashboard" className={secondaryButton}>
              <LayoutDashboard size={15} aria-hidden="true" />
              Patient Dashboard
            </Link>
            <Link href="/doctors" className={textLink}>
              Book another appointment
            </Link>
          </CardActions>
        </ResultCard>
      </PaymentPageShell>
    );
  }

  if (isCancelled) {
    return (
      <PaymentPageShell>
        <ResultCard>
          <PaymentBrandBar />

          <StatusHeader
            tone="red"
            icon={<XCircle size={20} aria-hidden="true" />}
            eyebrow="Payment Not Completed"
            title="This appointment was not confirmed"
            description="This appointment was cancelled before payment was completed. No successful payment is recorded for this booking."
          />

          <CardBody>
            <AppointmentSummaryCard
              appointment={appointment}
              doctor={doctor}
              title="Cancelled Appointment"
              description="Details of this booking for your records"
              showPaymentDetails
              showBookingReference={false}
            />

            <p className="text-[10px] leading-4 text-[#71817E]">
              If you notice a charge on your statement, please contact CareSync
              support with your booking reference.
            </p>
          </CardBody>

          <CardActions>
            {appointment.doctorId && (
              <Link
                href={`/doctors/${appointment.doctorId}`}
                className={primaryButton}
              >
                <CalendarDays size={15} aria-hidden="true" />
                Return to Doctor &amp; Rebook
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            )}
            <Link href="/dashboard" className={secondaryButton}>
              <LayoutDashboard size={15} aria-hidden="true" />
              Back to Dashboard
            </Link>
            <Link
              href="/dashboard/patient/appointments"
              className={textLink}
            >
              View My Appointments
            </Link>
          </CardActions>
        </ResultCard>
      </PaymentPageShell>
    );
  }

  // Still Pending: the webhook or backend verification has not confirmed yet.
  return (
    <PaymentPageShell>
      <ResultCard>
        <PaymentBrandBar />

        <StatusHeader
          tone="amber"
          icon={<Clock3 size={20} aria-hidden="true" />}
          eyebrow="Payment Verification Pending"
          title="We're confirming your payment"
          description="We haven't received final confirmation from Stripe yet. This does not mean your payment failed — confirmation can take a few moments."
        />

        <CardBody>
          <PaymentVerificationPoller sessionId={sessionId} />

          <AppointmentSummaryCard
            appointment={appointment}
            doctor={doctor}
            title="Appointment Summary"
            description="Your slot is held while CareSync verifies the payment"
            showPaymentDetails
            showBookingReference={false}
          />

          <p className="text-[10px] leading-4 text-[#71817E]">
            Only a verified payment marks an appointment as Paid and Confirmed.
            Keep this page open for automatic checks, or check My Appointments
            later.
          </p>
        </CardBody>

        <CardActions>
          <Link
            href="/dashboard/patient/appointments"
            className={primaryButton}
          >
            <CalendarDays size={15} aria-hidden="true" />
            View My Appointments
          </Link>
          <Link href="/dashboard" className={secondaryButton}>
            <LayoutDashboard size={15} aria-hidden="true" />
            Back to Dashboard
          </Link>
          {appointment.doctorId && (
            <Link
              href={`/doctors/${appointment.doctorId}`}
              className={textLink}
            >
              Return to Doctor Page
            </Link>
          )}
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

function StatusHeader({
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
    amber: {
      wrap: "border-amber-200/80 bg-amber-50/80",
      icon: "bg-amber-100 text-amber-700",
      eyebrow: "text-amber-700",
    },
    red: {
      wrap: "border-rose-200/80 bg-rose-50/80",
      icon: "bg-rose-100 text-rose-700",
      eyebrow: "text-rose-700",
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
          className={`flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.14em] ${current.eyebrow}`}
        >
          {tone === "success" && (
            <ShieldCheck size={12} aria-hidden="true" />
          )}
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

function TransactionTile({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#71817E]">
        <ReceiptText
          size={12}
          aria-hidden="true"
          className="text-[#378A88]"
        />
        {label}
      </dt>
      <dd
        className={`mt-0.5 break-words text-xs font-bold text-[#193F5B] ${
          mono ? "break-all font-mono tracking-tight" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
