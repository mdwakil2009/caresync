import type { ReactNode } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BriefcaseMedical,
  Building2,
  CalendarCheck,
  CalendarDays,
  Clock3,
  CreditCard,
  GraduationCap,
  Languages,
  LockKeyhole,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Wallet,
} from "lucide-react";

import DoctorBookingPanel from "@/components/appointments/doctor-booking-panel";
import {
  getDoctorAvailableSlots,
  getDoctorById,
} from "@/lib/actions/dashboard/operator.action";
import { auth } from "@/lib/auth";
import {
  formatCurrency,
  formatDoctorName,
  formatSlotDate,
  formatTime,
  getCurrentTimestamp,
  getDoctorLanguages,
  getInitials,
  getSlotState,
} from "@/lib/appointments/format";
import type {
  AppointmentSlot,
  BookingViewer,
  DoctorProfile,
} from "@/types/appointments";

export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ slot?: string | string[] }>;
};

type SessionUserShape = {
  name?: string | null;
  phone?: string | null;
  role?: string | null;
};

const panel =
  "rounded-2xl border border-[#193F5B]/10 bg-white shadow-[0_8px_30px_-24px_rgba(16,42,67,0.35)]";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] focus-visible:ring-offset-2";

export default async function DoctorDetailsPage({
  params,
  searchParams,
}: Props) {
  const [{ id }, resolvedSearchParams, requestHeaders] = await Promise.all([
    params,
    searchParams,
    headers(),
  ]);

  const [doctorResult, slotResult, session] = await Promise.all([
    getDoctorById(id),
    getDoctorAvailableSlots(id),
    auth.api.getSession({ headers: requestHeaders }).catch(() => null),
  ]);

  if (!doctorResult?.success || !doctorResult?.doctor) {
    notFound();
  }

  const doctor = doctorResult.doctor as DoctorProfile;
  const slots = (slotResult?.slots ?? []) as AppointmentSlot[];
  const slotsFailed = slotResult?.success === false;

  const rawInitialSlot = resolvedSearchParams?.slot;
  const initialSlotId =
    (Array.isArray(rawInitialSlot) ? rawInitialSlot[0] : rawInitialSlot)
      ?.trim()
      .slice(0, 120) || null;

  const sessionUser = session?.user as SessionUserShape | undefined;
  const normalizedRole =
    typeof sessionUser?.role === "string"
      ? sessionUser.role.trim().toLowerCase()
      : "";
  const isAuthenticated = Boolean(sessionUser);

  const viewer: BookingViewer = {
    isAuthenticated,
    isPatient:
      isAuthenticated &&
      (normalizedRole === "" ||
        normalizedRole === "user" ||
        normalizedRole === "patient"),
    defaultName:
      typeof sessionUser?.name === "string" ? sessionUser.name.trim() : "",
    defaultPhone:
      typeof sessionUser?.phone === "string" ? sessionUser.phone.trim() : "",
  };

  const doctorName = formatDoctorName(doctor.user?.name);
  const doctorImage =
    typeof doctor.user?.image === "string" && doctor.user.image.trim()
      ? doctor.user.image
      : null;
  const initials = doctor.user?.name?.trim()
    ? getInitials(doctor.user.name)
    : "DR";

  const experienceLabel =
    typeof doctor.experience === "number" && doctor.experience > 0
      ? `${doctor.experience} ${doctor.experience === 1 ? "year" : "years"}`
      : "Not specified";
  const feeLabel = formatCurrency(doctor.consultationFee ?? null);
  const languages = getDoctorLanguages(doctor.languages);

  const serverNow = getCurrentTimestamp();
  const openSlots = slots
    .filter((slot) => getSlotState(slot, serverNow) === "available")
    .sort((a, b) =>
      `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
    );
  const nextSlot = openSlots[0];

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F4F7F8] pb-10 text-[#193F5B]">
      {/* PROFILE HERO */}
      <header className="relative overflow-hidden bg-[#102A43] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-40 size-[28rem] rounded-full border border-white/[0.06]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-28 size-[22rem] rounded-full border border-white/[0.08]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 left-1/3 size-80 rounded-full bg-[#378A88]/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-3 sm:px-6 sm:pb-24 lg:px-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300"
          >
            <Link
              href="/doctors"
              className={`group inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-white transition-colors hover:text-[#A8DCD5] ${focusRing}`}
            >
              <ArrowLeft
                size={16}
                aria-hidden="true"
                className="transition-transform group-hover:-translate-x-1"
              />
              Back to Doctors
            </Link>

            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-slate-500">
                /
              </li>
              <li>
                <Link
                  href="/doctors"
                  className="transition-colors hover:text-white"
                >
                  Doctors
                </Link>
              </li>
              <li aria-hidden="true" className="text-slate-500">
                /
              </li>
              <li
                aria-current="page"
                className="max-w-[10rem] truncate font-medium text-white sm:max-w-xs"
              >
                {doctorName}
              </li>
            </ol>
          </nav>

          {/* Doctor summary */}
          <div className="mt-7 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-7">
              <div className="relative w-fit shrink-0">
                <div className="size-28 overflow-hidden rounded-2xl border border-white/20 bg-[#193F5B] shadow-2xl shadow-black/20 ring-4 ring-white/10 sm:size-36">
                  {doctorImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={doctorImage}
                      alt={doctorName}
                      width={144}
                      height={144}
                      className="size-full object-cover object-[center_20%]"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center">
                      <span className="text-3xl font-bold tracking-wide text-[#A8DCD5] sm:text-4xl">
                        {initials}
                      </span>
                    </div>
                  )}
                </div>

                {doctor.isVerified && (
                  <span className="absolute -bottom-2 -right-2 flex size-9 items-center justify-center rounded-xl border-2 border-[#102A43] bg-[#0D6046] text-white shadow-lg">
                    <BadgeCheck size={20} aria-hidden="true" />
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div
                  className={`mb-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                    doctor.isVerified
                      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                      : "border-amber-400/30 bg-amber-400/10 text-amber-300"
                  }`}
                >
                  {doctor.isVerified ? (
                    <ShieldCheck size={13} aria-hidden="true" />
                  ) : (
                    <ShieldAlert size={13} aria-hidden="true" />
                  )}
                  {doctor.isVerified
                    ? "Verified Specialist"
                    : "Verification Pending"}
                </div>

                <h1 className="break-words text-3xl font-bold tracking-tight sm:text-4xl">
                  {doctorName}
                </h1>

                <p className="mt-2 text-base font-semibold text-[#A8DCD5] sm:text-lg">
                  {doctor.specialization || "Medical Specialist"}
                </p>

                <p className="mt-1 break-words text-sm text-slate-300">
                  {doctor.degree || "Qualification not specified"}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <BriefcaseMedical
                      size={14}
                      aria-hidden="true"
                      className="text-[#A8DCD5]"
                    />
                    {experienceLabel} experience
                  </span>

                  {doctor.clinicName && (
                    <span className="inline-flex items-center gap-1.5">
                      <Building2
                        size={14}
                        aria-hidden="true"
                        className="text-[#A8DCD5]"
                      />
                      {doctor.clinicName}
                    </span>
                  )}

                  {languages.length > 0 && (
                    <span className="inline-flex items-center gap-1.5">
                      <Languages
                        size={14}
                        aria-hidden="true"
                        className="text-[#A8DCD5]"
                      />
                      {languages.join(", ")}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Desktop hero CTA */}
            <a
              href="#booking"
              className={`hidden min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#102A43] shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#A8DCD5] md:inline-flex ${focusRing} focus-visible:ring-[#A8DCD5] focus-visible:ring-offset-[#102A43]`}
            >
              <CalendarDays size={17} aria-hidden="true" />
              Book Appointment
              <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {/* KEY FACTS */}
      <div className="relative mx-auto -mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <dl
          className={`${panel} grid grid-cols-2 gap-y-4 py-4 lg:grid-cols-4`}
        >
          <Fact
            icon={<BriefcaseMedical size={18} />}
            label="Experience"
            value={experienceLabel}
          />
          <Fact
            icon={<Wallet size={18} />}
            label="Consultation Fee"
            value={feeLabel}
          />
          <Fact
            icon={<CalendarCheck size={18} />}
            label="Open Slots"
            value={
              slotsFailed ? "Unavailable" : `${openSlots.length} available`
            }
          />
          <Fact
            icon={<ShieldCheck size={18} />}
            label="BMDC Registration"
            value={doctor.bmdcNumber || "Not provided"}
          />
        </dl>
      </div>

      {/* MAIN CONTENT */}
      <div className="mx-auto mt-6 grid max-w-7xl items-start gap-5 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_420px] xl:gap-6 lg:px-8">
        {/* LEFT — DOCTOR INFORMATION */}
        <div className="order-2 min-w-0 space-y-5 lg:order-1">
          {/* About */}
          <section
            aria-labelledby="about-heading"
            className={`${panel} p-5 sm:p-6`}
          >
            <SectionHeading
              id="about-heading"
              icon={<Stethoscope size={19} />}
              title="About the Specialist"
              subtitle="Professional overview"
            />

            <div className="relative mt-5 overflow-hidden rounded-xl bg-[#F4F7F8] p-4 sm:p-5">
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 h-full w-1 bg-[#378A88]"
              />
              <p className="whitespace-pre-line break-words text-sm leading-7 text-slate-600">
                {doctor.bio ||
                  "This doctor hasn't added a professional biography yet. You can still review their credentials and book an available consultation slot."}
              </p>
            </div>

            {languages.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#193F5B]/10 pt-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#193F5B]">
                  <Languages
                    size={15}
                    aria-hidden="true"
                    className="text-[#378A88]"
                  />
                  Languages
                </span>

                <ul className="flex flex-wrap gap-1.5">
                  {languages.map((language) => (
                    <li
                      key={language}
                      className="rounded-full border border-[#378A88]/20 bg-[#EFF5F2] px-2.5 py-1 text-[11px] font-semibold text-[#0D6046]"
                    >
                      {language}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Credentials & Practice */}
          <section
            aria-labelledby="credentials-heading"
            className={`${panel} p-5 sm:p-6`}
          >
            <SectionHeading
              id="credentials-heading"
              icon={<GraduationCap size={19} />}
              title="Credentials & Practice"
              subtitle="Education, registration and clinic details"
            />

            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              <Credential
                icon={<GraduationCap size={18} />}
                label="Education"
                value={doctor.degree || "Not specified"}
              />
              <Credential
                icon={<Stethoscope size={18} />}
                label="Specialization"
                value={doctor.specialization || "Not specified"}
              />
              <Credential
                icon={<BriefcaseMedical size={18} />}
                label="Experience"
                value={experienceLabel}
              />
              <Credential
                icon={<ShieldCheck size={18} />}
                label="BMDC Registration"
                value={doctor.bmdcNumber || "Not provided"}
              />
            </dl>

            {/* Clinic */}
            <div className="relative mt-4 overflow-hidden rounded-xl bg-[#102A43] p-5 text-white">
              <div
                aria-hidden="true"
                className="absolute -right-12 -top-16 size-48 rounded-full border border-white/10"
              />
              <div
                aria-hidden="true"
                className="absolute -right-5 -top-9 size-32 rounded-full border border-white/10"
              />

              <div className="relative flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#A8DCD5]"
                >
                  <Building2 size={21} />
                </span>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A8DCD5]">
                    Clinic Location
                  </p>

                  <h3 className="mt-1.5 break-words text-base font-bold sm:text-lg">
                    {doctor.clinicName || "Clinic information unavailable"}
                  </h3>

                  <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-slate-300">
                    <MapPin
                      size={16}
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-[#A8DCD5]"
                    />
                    <span className="min-w-0 break-words">
                      {doctor.clinicAddress || "Address not provided"}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Booking flow overview */}
          <section
            aria-labelledby="booking-flow-heading"
            className={`${panel} p-5 sm:p-6`}
          >
            <SectionHeading
              id="booking-flow-heading"
              icon={<ShieldCheck size={19} />}
              title="How Booking Works"
              subtitle="A simple, protected three-step process"
            />

            <ol className="mt-5 grid gap-3 sm:grid-cols-3">
              <FlowStep
                number="01"
                icon={<CalendarDays size={18} />}
                title="Choose a Slot"
                text="Pick any time marked as Available. Booked and unavailable slots cannot be selected."
              />
              <FlowStep
                number="02"
                icon={<Clock3 size={18} />}
                title="Share Your Details"
                text="Enter the patient name, phone and reason for the visit. Your slot is held while you pay."
              />
              <FlowStep
                number="03"
                icon={<CreditCard size={18} />}
                title="Pay via Stripe"
                text="Complete payment on Stripe's secure checkout. Your appointment is confirmed only after CareSync verifies it."
              />
            </ol>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#DCE9E5] bg-[#EFF5F2] px-3.5 py-3">
              <LockKeyhole
                size={15}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#0D6046]"
              />
              <p className="text-[11px] leading-5 text-[#527F70]">
                If you leave the payment page without paying, your appointment
                is not confirmed and the held slot is released for other
                patients.
              </p>
            </div>
          </section>
        </div>

        {/* RIGHT — BOOKING PANEL */}
        <aside
          id="booking"
          aria-label="Book an appointment"
          className="order-1 min-w-0 scroll-mt-5 lg:order-2 lg:sticky lg:top-5"
        >
          <DoctorBookingPanel
            doctor={doctor}
            slots={slots}
            slotsFailed={slotsFailed}
            serverNow={serverNow}
            initialSlotId={initialSlotId}
            viewer={viewer}
          />

          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-[#71817E]">
            <ShieldCheck
              size={14}
              aria-hidden="true"
              className="text-[#378A88]"
            />
            <span>Secure booking protected by CareSync</span>
            {nextSlot && (
              <>
                <span aria-hidden="true" className="text-[#B7C4C1]">
                  ·
                </span>
                <span>
                  Next available:{" "}
                  {formatSlotDate(nextSlot.date, {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                  })}{" "}
                  at {formatTime(nextSlot.startTime)}
                </span>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* FOOTER NOTE */}
      <p className="mx-auto mt-8 max-w-7xl px-4 text-center text-xs text-[#71817E] sm:px-6 lg:px-8">
        © CareSync Healthcare Platform. Your Health, Our Priority.
      </p>
    </main>
  );
}

function Fact({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 border-[#193F5B]/10 px-3 min-[420px]:gap-3 sm:px-5 lg:border-l lg:first:border-l-0">
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#378A88]/10 text-[#378A88] sm:size-10"
      >
        {icon}
      </span>

      <div className="min-w-0">
        <dt className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
          {label}
        </dt>
        <dd className="mt-0.5 break-words text-xs font-bold sm:text-sm">
          {value}
        </dd>
      </div>
    </div>
  );
}

function SectionHeading({
  id,
  icon,
  title,
  subtitle,
}: {
  id: string;
  icon: ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF5F2] text-[#378A88]"
      >
        {icon}
      </span>

      <div className="min-w-0">
        <h2 id={id} className="text-base font-bold tracking-tight sm:text-lg">
          {title}
        </h2>
        <p className="mt-0.5 text-xs text-[#71817E]">{subtitle}</p>
      </div>
    </div>
  );
}

function Credential({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-transparent bg-[#F4F7F8] p-3.5 transition-colors hover:border-[#378A88]/20 hover:bg-[#378A88]/5">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#378A88] shadow-sm"
      >
        {icon}
      </span>

      <div className="min-w-0">
        <dt className="text-[11px] font-medium text-slate-500">{label}</dt>
        <dd className="mt-1 break-words text-sm font-semibold">{value}</dd>
      </div>
    </div>
  );
}

function FlowStep({
  number,
  icon,
  title,
  text,
}: {
  number: string;
  icon: ReactNode;
  title: string;
  text: string;
}) {
  return (
    <li className="relative rounded-xl border border-[#193F5B]/10 bg-[#F8FAF9] p-4">
      <div className="flex items-center justify-between gap-2">
        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-xl bg-white text-[#378A88] shadow-sm"
        >
          {icon}
        </span>
        <span className="text-[10px] font-bold tabular-nums tracking-wider text-[#378A88]">
          {number}
        </span>
      </div>

      <h3 className="mt-3 text-sm font-bold text-[#193F5B]">{title}</h3>
      <p className="mt-1 text-[11px] leading-5 text-[#71817E]">{text}</p>
    </li>
  );
}
