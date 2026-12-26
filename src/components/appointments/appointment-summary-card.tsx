import type { ReactNode } from "react";
import {
  CalendarDays,
  Clock3,
  CreditCard,
  MapPin,
  Phone,
  ReceiptText,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Video,
  Wallet,
} from "lucide-react";

import {
  formatAppointmentDate,
  formatCurrency,
  formatDoctorName,
  formatPaidAt,
  formatTime,
  getBookingReference,
  getConsultationModeLabel,
  getInitials,
} from "@/lib/appointments/format";
import type {
  AppointmentDoctorSummary,
  AppointmentRecord,
} from "@/types/appointments";

type AppointmentSummaryCardProps = {
  appointment: AppointmentRecord;
  doctor?: AppointmentDoctorSummary | null;
  title?: string;
  description?: string;
  showPaymentDetails?: boolean;
  showBookingReference?: boolean;
  className?: string;
};

export default function AppointmentSummaryCard({
  appointment,
  doctor,
  title = "Appointment Details",
  description,
  showPaymentDetails = false,
  showBookingReference = true,
  className = "",
}: AppointmentSummaryCardProps) {
  const doctorInfo = doctor ?? appointment.doctor ?? null;
  const doctorName = doctorInfo?.name
    ? formatDoctorName(doctorInfo.name)
    : "Doctor";
  const doctorImage =
    typeof doctorInfo?.image === "string" && doctorInfo.image.trim()
      ? doctorInfo.image
      : null;

  const isPaid = appointment.paymentStatus === "Paid";
  const paidAmount =
    appointment.paidAmount ?? (isPaid ? appointment.fee : null);
  const paidAt = formatPaidAt(appointment.paidAt);

  const doctorSubtitle = [doctorInfo?.specialization, doctorInfo?.degree]
    .filter((item): item is string => Boolean(item && item.trim()))
    .join(" · ");

  return (
    <section
      aria-label={title}
      className={`rounded-xl border border-[#193F5B]/10 bg-white p-3.5 sm:p-4 ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[13px] font-bold text-[#193F5B] sm:text-sm">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-[11px] leading-4 text-[#71817E]">
              {description}
            </p>
          )}
        </div>

        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF5F2] text-[#378A88]"
        >
          <ReceiptText size={15} />
        </span>
      </div>

      {/* Doctor */}
      <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-[#DCE9E5] bg-[#F6FAF9] p-2.5">
        <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#102A43] text-xs font-bold tracking-wide text-[#A8DCD5]">
          {doctorImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={doctorImage}
              alt={doctorName}
              width={40}
              height={40}
              className="size-full object-cover object-[center_20%]"
            />
          ) : (
            getInitials(doctorInfo?.name || doctorName)
          )}
        </span>

        <div className="min-w-0">
          <p className="break-words text-[13px] font-bold leading-5 text-[#193F5B]">
            {doctorName}
          </p>
          {doctorSubtitle ? (
            <p className="break-words text-[10px] font-semibold leading-4 text-[#378A88]">
              {doctorSubtitle}
            </p>
          ) : (
            <p className="flex items-center gap-1 text-[10px] leading-4 text-[#71817E]">
              <Stethoscope size={11} aria-hidden="true" />
              Specialist
            </p>
          )}
          {doctorInfo?.clinicName && (
            <p className="mt-0.5 flex items-start gap-1 text-[10px] leading-4 text-[#71817E]">
              <MapPin
                size={11}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#378A88]"
              />
              <span className="break-words">
                {doctorInfo.clinicName}
                {doctorInfo.clinicAddress ? `, ${doctorInfo.clinicAddress}` : ""}
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Details */}
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 sm:grid-cols-3">
        <DetailItem
          icon={<UserRound size={13} />}
          label="Patient"
          value={appointment.patientName || "Not provided"}
          hint={appointment.phone || undefined}
          hintIcon={<Phone size={11} />}
        />

        <DetailItem
          icon={<CalendarDays size={13} />}
          label="Date"
          value={formatAppointmentDate(appointment.date)}
        />

        <DetailItem
          icon={<Clock3 size={13} />}
          label="Time"
          value={`${formatTime(appointment.startTime)} – ${formatTime(
            appointment.endTime,
          )}`}
        />

        <DetailItem
          icon={
            appointment.mode === "online" ? (
              <Video size={13} />
            ) : (
              <MapPin size={13} />
            )
          }
          label="Consultation Mode"
          value={getConsultationModeLabel(appointment.mode)}
        />

        <DetailItem
          icon={<Wallet size={13} />}
          label="Consultation Fee"
          value={formatCurrency(appointment.fee)}
        />

        {showBookingReference && (
          <DetailItem
            icon={<ReceiptText size={13} />}
            label="Booking Reference"
            value={getBookingReference(appointment)}
            mono
          />
        )}

        {showPaymentDetails && (
          <>
            <DetailItem
              icon={<CreditCard size={13} />}
              label="Payment Status"
              value={appointment.paymentStatus || "Unpaid"}
              valueClassName={isPaid ? "text-[#0D6046]" : "text-amber-700"}
            />

            <DetailItem
              icon={<ShieldCheck size={13} />}
              label="Amount Paid"
              value={
                isPaid && paidAmount !== null
                  ? formatCurrency(paidAmount)
                  : "Not paid"
              }
              valueClassName={isPaid ? "text-[#0D6046]" : undefined}
            />

            <DetailItem
              icon={<ReceiptText size={13} />}
              label="Transaction ID"
              value={appointment.transactionId || "Not available"}
              mono
            />

            {paidAt && (
              <DetailItem
                icon={<Clock3 size={13} />}
                label="Paid On"
                value={paidAt}
              />
            )}
          </>
        )}
      </dl>

      {/* Status line */}
      <div
        className={`mt-3 flex items-start gap-2 rounded-lg border px-2.5 py-2 text-[10px] leading-4 ${
          appointment.status === "Cancelled"
            ? "border-red-200 bg-red-50/70 text-red-800"
            : isPaid
              ? "border-emerald-200 bg-emerald-50/70 text-[#0D6046]"
              : "border-amber-200 bg-amber-50/70 text-amber-900"
        }`}
      >
        <ShieldCheck
          size={13}
          aria-hidden="true"
          className="mt-0.5 shrink-0"
        />
        <span>
          Appointment status:{" "}
          <strong className="font-bold">
            {appointment.status || "Pending"}
          </strong>
          {" · "}
          Payment status:{" "}
          <strong className="font-bold">
            {appointment.paymentStatus || "Unpaid"}
          </strong>
        </span>
      </div>
    </section>
  );
}

function DetailItem({
  icon,
  label,
  value,
  hint,
  hintIcon,
  mono = false,
  valueClassName = "",
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint?: string;
  hintIcon?: ReactNode;
  mono?: boolean;
  valueClassName?: string;
}) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.1em] text-[#71817E]">
        <span aria-hidden="true" className="text-[#378A88]">
          {icon}
        </span>
        {label}
      </dt>
      <dd
        className={`mt-0.5 break-words text-xs font-semibold leading-4 text-[#193F5B] ${
          mono ? "break-all font-mono tracking-tight" : ""
        } ${valueClassName}`}
      >
        {value}
      </dd>
      {hint && (
        <dd className="mt-0.5 flex items-center gap-1 text-[10px] text-[#71817E]">
          {hintIcon && (
            <span aria-hidden="true" className="text-[#378A88]">
              {hintIcon}
            </span>
          )}
          {hint}
        </dd>
      )}
    </div>
  );
}
