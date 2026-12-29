import type { ReactNode } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Clock3,
  CreditCard,
  Languages,
  LockKeyhole,
  MapPin,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import DoctorBookingPanel from "@/components/appointments/doctor-booking-panel";
import { ErrorToast, Float, Reveal, ShareButton } from "../doctors-client";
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

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B45D6] focus-visible:ring-offset-2";

const muted = "text-[#6B6880] dark:text-slate-400";
const card =
  "rounded-3xl border border-[#1F1A3D]/10 bg-white dark:border-white/10 dark:bg-slate-900";

const steps = [
  {
    icon: CalendarDays,
    title: "Choose a slot",
    text: "Pick any time marked as Available. Booked and unavailable slots cannot be selected.",
  },
  {
    icon: Clock3,
    title: "Share your details",
    text: "Enter the patient name, phone and reason for the visit. Your slot is held while you pay.",
  },
  {
    icon: CreditCard,
    title: "Pay via Stripe",
    text: "Pay on Stripe's secure checkout. Your appointment is confirmed only after CareSync verifies it.",
  },
];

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

  const nextSlotDate = nextSlot
    ? formatSlotDate(nextSlot.date, {
        weekday: "short",
        day: "numeric",
        month: "short",
      })
    : null;
  const nextSlotTime = nextSlot ? formatTime(nextSlot.startTime) : null;
  const openSlotsLabel = slotsFailed
    ? "Unavailable"
    : `${openSlots.length} available`;

  const facts = [
    { label: "Experience", value: experienceLabel },
    { label: "Fee", value: feeLabel },
    { label: "Open slots", value: openSlotsLabel },
  ];

  const credentials = [
    { label: "Education", value: doctor.degree || "Not specified" },
    { label: "Specialization", value: doctor.specialization || "Not specified" },
    { label: "Experience", value: experienceLabel },
    { label: "BMDC Registration", value: doctor.bmdcNumber || "Not provided" },
  ];

  return (
    <main className="min-h-screen bg-[#F3F2FA] pb-24 text-[#1F1A3D] lg:pb-8 dark:bg-slate-950 dark:text-slate-100">
      {slotsFailed && <ErrorToast message="Could not load appointment slots." />}

      <div className="mx-auto max-w-5xl px-3 sm:px-5">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-2 py-2">
          <Link href="/doctors" className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-bold hover:text-[#5B45D6] ${focusRing}`}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Doctors
          </Link>
          <ol className={`flex min-w-0 items-center gap-1.5 text-xs ${muted}`}>
            <li><Link href="/" className="hover:text-[#5B45D6]">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/doctors" className="hover:text-[#5B45D6]">Doctors</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="max-w-32 truncate font-bold">{doctorName}</li>
          </ol>
        </nav>

        <div className="space-y-4">
          {/* DOCTOR BANNER */}
          <Reveal>
            <header className={`p-4 sm:p-5 ${card}`}>
              <div className="flex flex-wrap items-center gap-4">
                <Float className="relative w-fit shrink-0">
                  <div className="size-20 overflow-hidden rounded-full bg-[#EDEAFF] ring-2 ring-[#5B45D6] ring-offset-4 sm:size-24 dark:ring-offset-slate-900">
                    {doctorImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={doctorImage} alt={doctorName} className="size-full object-cover object-[center_20%]" />
                    ) : (
                      <span className="flex size-full items-center justify-center text-2xl font-extrabold text-[#5B45D6]">
                        {initials}
                      </span>
                    )}
                  </div>
                  {doctor.isVerified && (
                    <BadgeCheck className="absolute -right-1 bottom-0 size-7 rounded-full bg-[#FF7A59] p-1 text-[#1F1A3D]" aria-hidden="true" />
                  )}
                </Float>

                <div className="min-w-0 flex-1">
                  <p className={`inline-flex items-center gap-1 text-[11px] font-bold ${doctor.isVerified ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300"}`}>
                    {doctor.isVerified ? (
                      <ShieldCheck className="size-3.5" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="size-3.5" aria-hidden="true" />
                    )}
                    {doctor.isVerified ? "Verified Specialist" : "Verification Pending"}
                  </p>
                  <h1 className="text-2xl font-extrabold tracking-tight break-words">{doctorName}</h1>
                  <p className="text-sm font-bold text-[#5B45D6] dark:text-violet-300">
                    {doctor.specialization || "Medical Specialist"}
                  </p>
                  <p className={`text-xs break-words ${muted}`}>{doctor.degree || "Qualification not specified"}</p>
                </div>

                <div className="rounded-full border border-[#1F1A3D]/10 bg-white">
                  <ShareButton id={id} name={doctorName} />
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-3 border-t border-[#1F1A3D]/10 pt-3 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
                <dl className="grid grid-cols-3 divide-x divide-[#1F1A3D]/10 dark:divide-white/10">
                  {facts.map(({ label, value }) => (
                    <div key={label} className="flex min-w-0 flex-col-reverse px-3 first:pl-0 sm:px-5">
                      <dt className={`text-[10px] ${muted}`}>{label}</dt>
                      <dd className="text-sm font-extrabold break-words">{value}</dd>
                    </div>
                  ))}
                </dl>
                <a href="#booking" className={`flex min-h-11 items-center gap-2 rounded-full bg-[#FFF1EC] px-4 py-1.5 text-xs text-[#1F1A3D] hover:bg-[#FFE2DA] ${focusRing}`}>
                  <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
                  <span>
                    Next available:{" "}
                    <strong>
                      {slotsFailed
                        ? "Unavailable right now"
                        : nextSlot
                          ? `${nextSlotDate}, ${nextSlotTime}`
                          : "No open slot yet"}
                    </strong>
                  </span>
                </a>
              </div>
            </header>
          </Reveal>

          {/* BOOKING: scrolls with the page, no sticky or inner scroll */}
          <section id="booking" aria-label="Book an appointment" className="scroll-mt-24">
            <DoctorBookingPanel
              doctor={doctor}
              slots={slots}
              slotsFailed={slotsFailed}
              serverNow={serverNow}
              initialSlotId={initialSlotId}
              viewer={viewer}
            />
          </section>

          {/* INFORMATION GRID */}
          <div className="grid gap-4 md:grid-cols-5">
            <Box id="about" title="About" className={`md:col-span-3 ${card}`}>
              <p className={`text-[13px] leading-6 break-words whitespace-pre-line ${muted}`}>
                {doctor.bio ||
                  "This doctor hasn't added a professional biography yet. You can still review their credentials and book an available consultation slot."}
              </p>
              {languages.length > 0 && (
                <p className="mt-3 flex items-center gap-1.5 text-xs font-bold">
                  <Languages className="size-3.5 text-[#5B45D6]" aria-hidden="true" />
                  Speaks {languages.join(", ")}
                </p>
              )}
            </Box>

            <Box id="clinic" title="Clinic location" className="rounded-3xl bg-[#5B45D6] text-white md:col-span-2">
              <p className="text-base font-extrabold break-words">{doctor.clinicName || "Clinic information unavailable"}</p>
              <p className="mt-1 flex items-start gap-1.5 text-xs leading-5 text-white/80">
                <MapPin className="mt-1 size-3.5 shrink-0" aria-hidden="true" />
                <span className="min-w-0 break-words">{doctor.clinicAddress || "Address not provided"}</span>
              </p>
              {doctor.clinicAddress && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    [doctor.clinicName, doctor.clinicAddress].filter(Boolean).join(", "),
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-[#1F1A3D] hover:bg-[#EDEAFF] ${focusRing}`}
                >
                  Open in Google Maps
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              )}
            </Box>

            <Box id="credentials" title="Credentials" className={`md:col-span-2 ${card}`}>
              <dl className="divide-y divide-[#1F1A3D]/10 dark:divide-white/10">
                {credentials.map(({ label, value }) => (
                  <div key={label} className="py-2 first:pt-0 last:pb-0">
                    <dt className={`text-[10px] ${muted}`}>{label}</dt>
                    <dd className="text-xs font-bold break-words">{value}</dd>
                  </div>
                ))}
              </dl>
            </Box>

            <Box id="how" title="How booking works" className={`md:col-span-3 ${card}`}>
              <ol className="space-y-3">
                {steps.map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#EDEAFF] text-[#5B45D6]">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-xs font-bold">{title}</h3>
                      <p className={`text-xs leading-5 ${muted}`}>{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-[11px] leading-5 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                <LockKeyhole className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                If you leave the payment page without paying, your appointment is
                not confirmed and the held slot is released for other patients.
              </p>
            </Box>
          </div>
        </div>

        <p className={`mt-6 text-center text-xs ${muted}`}>
          © CareSync Healthcare Platform. Your Health, Our Priority.
        </p>
      </div>

      {/* Mobile booking bar */}
      <div className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-between gap-3 rounded-2xl bg-[#1F1A3D] p-2 pl-4 text-white shadow-2xl lg:hidden [main:has(#booking:focus-within)_&]:hidden">
        <div>
          <p className="text-[10px] text-white/60">Consultation fee</p>
          <p className="text-base font-extrabold">{feeLabel}</p>
        </div>
        <a href="#booking" className={`inline-flex h-11 items-center gap-2 rounded-xl bg-[#FF7A59] px-5 text-sm font-bold text-[#1F1A3D] ${focusRing}`}>
          <CalendarDays className="size-4" aria-hidden="true" />
          Book Now
        </a>
      </div>
    </main>
  );
}

function Box({
  id,
  title,
  className,
  children,
}: {
  id: string;
  title: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={`min-w-0 scroll-mt-24 p-5 ${className}`}>
      <h2 id={`${id}-heading`} className="mb-3 text-sm font-extrabold">
        {title}
      </h2>
      {children}
    </section>
  );
}
