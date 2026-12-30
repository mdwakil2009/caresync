import type { ReactNode } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarDays,
  Clock3,
  CreditCard,
  GraduationCap,
  Languages,
  LockKeyhole,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Star,
  Stethoscope,
  UserRound,
  Video,
} from "lucide-react";

import DoctorBookingPanel, {
  MobileBookingBar,
} from "@/components/appointments/doctor-booking-panel";
import { ErrorToast, Reveal, ShareButton } from "../doctors-client";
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

// Rating fields are optional: rename these if your API uses other names.
type DoctorWithRating = DoctorProfile & {
  averageRating?: number | null;
  totalReviews?: number | null;
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2";

const muted = "text-slate-600 dark:text-slate-400";
const card =
  "rounded-[2rem] border border-slate-200/80 bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-teal-900/10 dark:border-slate-800 dark:bg-slate-900";

const steps = [
  {
    icon: Stethoscope,
    title: "Find your doctor",
    text: "Review credentials, clinic and fee before you decide.",
  },
  {
    icon: CalendarDays,
    title: "Pick a slot",
    text: "Only times marked Available can be selected.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    text: "Your slot is held while you pay on Stripe's checkout.",
  },
  {
    icon: Video,
    title: "Get consultation",
    text: "Visit the clinic or join online, based on your slot.",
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

  const doctor = doctorResult.doctor as DoctorWithRating;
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

  const specialization = doctor.specialization || "Medical Specialist";
  const experienceLabel =
    typeof doctor.experience === "number" && doctor.experience > 0
      ? `${doctor.experience} ${doctor.experience === 1 ? "year" : "years"}`
      : "Not specified";
  const languages = getDoctorLanguages(doctor.languages);

  const reviewCount = doctor.totalReviews ?? 0;
  const ratingLabel =
    typeof doctor.averageRating === "number" && doctor.averageRating > 0
      ? `${doctor.averageRating.toFixed(1)}${reviewCount > 0 ? ` (${reviewCount})` : ""}`
      : "No reviews yet";

  const serverNow = getCurrentTimestamp();
  const openSlots = slots
    .filter((slot) => getSlotState(slot, serverNow) === "available")
    .sort((a, b) =>
      `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
    );
  const nextSlot = openSlots[0];

  // Slot fees can differ from the profile fee, so show the lowest open one.
  const openFees = openSlots
    .map((slot) => slot.fee)
    .filter((fee): fee is number => typeof fee === "number");
  const lowestFee = openFees.length ? Math.min(...openFees) : null;
  const feeVaries = openFees.some((fee) => fee !== lowestFee);
  const feeText = formatCurrency(lowestFee ?? doctor.consultationFee ?? null);
  const feeLabel = feeVaries ? `From ${feeText}` : feeText;

  const nextSlotLabel = slotsFailed
    ? "Unavailable right now"
    : nextSlot
      ? `${formatSlotDate(nextSlot.date, { weekday: "short", day: "numeric", month: "short" })}, ${formatTime(nextSlot.startTime)}`
      : "No open slot yet";

  const modes = [
    openSlots.some((slot) => slot.mode === "online") && {
      label: "Online consultation",
      icon: Video,
    },
    openSlots.some((slot) => slot.mode !== "online") && {
      label: "In-person visit",
      icon: MapPin,
    },
  ].filter((mode) => mode !== false);

  const stats = [
    { label: "Experience", value: experienceLabel, icon: Award },
    { label: "Patient rating", value: ratingLabel, icon: Star },
    { label: "Consultation fee", value: feeLabel, icon: CreditCard },
    {
      label: "Open slots",
      value: slotsFailed ? "Unavailable" : String(openSlots.length),
      icon: CalendarDays,
    },
  ];

  const credentials = [
    { label: "Education", value: doctor.degree || "Not specified", icon: GraduationCap },
    { label: "Specialization", value: specialization, icon: Stethoscope },
    { label: "Experience", value: experienceLabel, icon: Clock3 },
    { label: "BMDC Registration", value: doctor.bmdcNumber || "Not provided", icon: ShieldCheck },
  ];

  const sections = [
    { href: "#booking", label: "Book" },
    { href: "#about", label: "About" },
    { href: "#credentials", label: "Credentials" },
    { href: "#clinic", label: "Clinic" },
    { href: "#how", label: "How it works" },
  ];

  return (
    <main className="min-h-screen bg-slate-50 pb-28 text-ink lg:pb-12 dark:bg-slate-950 dark:text-slate-100">
      {slotsFailed && <ErrorToast message="Could not load appointment slots." />}

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-2 py-3">
          <Link href="/doctors" className={`group inline-flex min-h-11 items-center gap-2 rounded-full text-sm font-bold hover:text-teal-700 ${focusRing}`}>
            <span className="flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white transition-transform group-hover:-translate-x-1 dark:border-slate-700 dark:bg-slate-900">
              <ArrowLeft className="size-4" aria-hidden="true" />
            </span>
            Back to Doctors
          </Link>
          <ol className={`flex min-w-0 items-center gap-1.5 text-xs ${muted}`}>
            <li><Link href="/" className="hover:text-teal-700">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/doctors" className="hover:text-teal-700">Doctors</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="max-w-40 truncate font-bold">{doctorName}</li>
          </ol>
        </nav>

        {/* HERO */}
        <Reveal>
          <header className="relative overflow-hidden rounded-[2.25rem] bg-ink p-5 text-white shadow-2xl shadow-teal-900/20 sm:p-8">
            <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-20 size-96 rounded-full bg-teal-400/20 blur-3xl" />
            <svg aria-hidden="true" viewBox="0 0 600 80" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 h-20 w-full text-teal-300/15">
              <path d="M0 40H210l14-22 18 46 20-62 18 52 12-14H600" fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>

            <div className="relative flex flex-col items-center gap-5 text-center md:flex-row md:items-end md:gap-8 md:text-left">
              <div className="relative shrink-0">
                <div className="size-36 overflow-hidden rounded-[2rem] bg-teal-100 ring-4 ring-white/15 md:h-52 md:w-44">
                  {doctorImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={doctorImage} alt={doctorName} className="size-full object-cover object-[center_20%] transition-transform duration-500 hover:scale-105" />
                  ) : (
                    <span className="flex size-full items-center justify-center text-4xl font-extrabold text-brand-dark">
                      {initials}
                    </span>
                  )}
                </div>
                {doctor.isVerified && (
                  <BadgeCheck className="absolute -right-2 -bottom-2 size-10 rounded-full border-4 border-ink bg-teal-300 p-1.5 text-ink" aria-hidden="true" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${doctor.isVerified ? "bg-teal-300/15 text-teal-200" : "bg-amber-300/15 text-amber-200"}`}>
                  {doctor.isVerified ? (
                    <ShieldCheck className="size-3.5" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="size-3.5" aria-hidden="true" />
                  )}
                  {doctor.isVerified ? "Verified Specialist" : "Verification Pending"}
                </p>
                <h1 className="mt-3 text-3xl font-extrabold tracking-tight break-words sm:text-4xl">{doctorName}</h1>
                <p className="mt-1 text-base font-bold text-teal-200">{specialization}</p>
                <p className="text-sm break-words text-white/70">{doctor.degree || "Qualification not specified"}</p>

                <ul className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
                  {modes.map(({ label, icon: Icon }) => (
                    <Chip key={label}>
                      <Icon className="size-3.5" aria-hidden="true" />
                      {label}
                    </Chip>
                  ))}
                  {languages.length > 0 && (
                    <Chip>
                      <Languages className="size-3.5" aria-hidden="true" />
                      {languages.join(", ")}
                    </Chip>
                  )}
                </ul>
              </div>

              <div className="absolute top-0 right-0 rounded-2xl bg-white dark:bg-slate-900">
                <ShareButton id={id} name={doctorName} />
              </div>
            </div>

            <dl className="relative mt-6 grid grid-cols-2 gap-2 lg:grid-cols-4">
              {stats.map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex min-w-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 transition-colors hover:bg-white/10">
                  <Icon className="size-5 shrink-0 text-teal-300" aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="text-[11px] text-white/60">{label}</dt>
                    <dd className="text-sm font-extrabold break-words">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </header>
        </Reveal>

        <nav aria-label="Page sections" className="my-4 flex gap-2 overflow-x-auto p-1">
          {sections.map(({ href, label }) => (
            <a key={href} href={href} className={`shrink-0 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold transition hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 ${focusRing}`}>
              {label}
            </a>
          ))}
        </nav>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-6">
            <div id="booking" className="scroll-mt-24">
              <Reveal>
                <DoctorBookingPanel
                  doctor={doctor}
                  slots={slots}
                  slotsFailed={slotsFailed}
                  serverNow={serverNow}
                  initialSlotId={initialSlotId}
                  viewer={viewer}
                />
              </Reveal>
            </div>

            <Reveal>
              <Box id="about" title={`About ${doctorName}`} icon={<UserRound className="size-5" aria-hidden="true" />}>
                <p className={`text-sm leading-7 break-words whitespace-pre-line ${muted}`}>
                  {doctor.bio ||
                    "This doctor hasn't added a professional biography yet. You can still review their credentials and book an available consultation slot."}
                </p>
              </Box>
            </Reveal>

            <Reveal>
              <Box id="credentials" title="Credentials" icon={<GraduationCap className="size-5" aria-hidden="true" />}>
                <dl className="grid gap-3 sm:grid-cols-2">
                  {credentials.map(({ label, value, icon: Icon }) => (
                    <div key={label} className="flex min-w-0 gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                      <Icon className="mt-0.5 size-4 shrink-0 text-teal-600" aria-hidden="true" />
                      <div className="min-w-0">
                        <dt className={`text-xs ${muted}`}>{label}</dt>
                        <dd className="text-sm font-bold break-words">{value}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </Box>
            </Reveal>

            <Reveal>
              <Box id="clinic" title="Clinic location" icon={<MapPin className="size-5" aria-hidden="true" />}>
                <div className="flex flex-col gap-4 rounded-2xl bg-teal-50 p-5 sm:flex-row sm:items-center sm:justify-between dark:bg-teal-950/40">
                  <div className="min-w-0">
                    <p className="font-extrabold break-words">{doctor.clinicName || "Clinic information unavailable"}</p>
                    <p className={`text-sm break-words ${muted}`}>{doctor.clinicAddress || "Address not provided"}</p>
                  </div>
                  {doctor.clinicAddress && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        [doctor.clinicName, doctor.clinicAddress].filter(Boolean).join(", "),
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-brand-dark px-5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-brand-dark ${focusRing}`}
                    >
                      Open in Google Maps
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </Box>
            </Reveal>

            <Reveal>
              <Box id="how" title="How CareSync works" icon={<CalendarDays className="size-5" aria-hidden="true" />}>
                <ol className="grid gap-3 sm:grid-cols-2">
                  {steps.map(({ icon: Icon, title, text }, index) => (
                    <li key={title} className="rounded-2xl border border-slate-200 p-4 transition hover:-translate-y-1 hover:border-teal-500 dark:border-slate-700">
                      <span className="flex items-center justify-between">
                        <Icon className="size-5 text-teal-600" aria-hidden="true" />
                        <span aria-hidden="true" className="text-2xl font-extrabold text-slate-200 dark:text-slate-700">{index + 1}</span>
                      </span>
                      <h3 className="mt-2 text-sm font-bold">{title}</h3>
                      <p className={`mt-1 text-xs leading-5 ${muted}`}>{text}</p>
                    </li>
                  ))}
                </ol>
                <p className="mt-4 flex items-start gap-2 rounded-2xl bg-amber-50 p-4 text-xs leading-5 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                  <LockKeyhole className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  If you leave the payment page without paying, your appointment is
                  not confirmed and the held slot is released for other patients.
                </p>
              </Box>
            </Reveal>
          </div>

          {/* STICKY ACTION CARD (desktop) */}
          <aside aria-label="Booking summary" className="sticky top-24 hidden space-y-4 lg:block">
            <div className={`${card} p-6`}>
              <p className={`text-xs ${muted}`}>Consultation fee</p>
              <p className="text-3xl font-extrabold tracking-tight">{feeLabel}</p>
              <div className="my-4 rounded-2xl bg-teal-50 p-4 dark:bg-teal-950/40">
                <p className={`flex items-center gap-2 text-xs ${muted}`}>
                  <span aria-hidden="true" className={`size-2 rounded-full ${nextSlot ? "bg-emerald-500" : "bg-slate-400"}`} />
                  Next available
                </p>
                <p className="mt-1 text-sm font-extrabold">{nextSlotLabel}</p>
              </div>
              <a href="#booking" className={`flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-brand-dark text-sm font-bold text-white shadow-lg shadow-teal-900/20 transition hover:-translate-y-0.5 hover:bg-brand-dark ${focusRing}`}>
                <CalendarDays className="size-4" aria-hidden="true" />
                {nextSlot ? "Book appointment" : "View schedule"}
              </a>
              <p className={`mt-4 flex items-start gap-2 text-xs leading-5 ${muted}`}>
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-600" aria-hidden="true" />
                Confirmed only after CareSync verifies your payment.
              </p>
              {doctor.specialization && (
                <Link href={`/doctors?specialization=${encodeURIComponent(doctor.specialization)}`} className={`mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs font-bold text-teal-700 hover:underline dark:border-slate-800 dark:text-teal-300 ${focusRing}`}>
                  More {doctor.specialization} specialists
                  <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                </Link>
              )}
            </div>
          </aside>
        </div>

        <p className={`mt-8 flex items-start justify-center gap-2 text-xs leading-5 ${muted}`}>
          <Siren className="mt-0.5 size-4 shrink-0 text-rose-600" aria-hidden="true" />
          Online booking is not for emergencies. In a medical emergency, call 999 or go to the nearest hospital.
        </p>
      </div>

      <MobileBookingBar feeLabel={feeLabel} nextSlotLabel={nextSlotLabel} />
    </main>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-white/90">
      {children}
    </li>
  );
}

function Box({
  id,
  title,
  icon,
  children,
}: {
  id: string;
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={`min-w-0 scroll-mt-24 p-5 sm:p-6 ${card}`}>
      <h2 id={`${id}-heading`} className="mb-4 flex items-center gap-3 text-lg font-extrabold tracking-tight break-words">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
          {icon}
        </span>
        <span className="min-w-0">{title}</span>
      </h2>
      {children}
    </section>
  );
}
