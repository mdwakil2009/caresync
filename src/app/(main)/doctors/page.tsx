
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseMedical,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
  TriangleAlert,
  Users,
  Sparkles,
} from "lucide-react";

import { getDoctors } from "@/lib/actions/dashboard/operator.action";
import {
  DoctorFilters,
  ErrorToast,
  Float,
  Reveal,
  ShareButton,
} from "./doctors-client";

// --------------------------------------------------
// Types
// --------------------------------------------------

type SearchParams = {
  search?: string;
  specialization?: string;
  minFee?: string;
  maxFee?: string;
  location?: string;
  sortBy?: string;
  sortOrder?: string;
  page?: string;
};

type Doctor = {
  id: string;
  user?: {
    name?: string;
    image?: string;
  };
  degree?: string;
  specialization?: string;
  bmdcNumber?: string;
  experience?: number;
  consultationFee?: number;
  clinicName?: string;
  clinicAddress?: string;
  bio?: string;
  isVerified?: boolean;
};

// --------------------------------------------------
// Constants
// --------------------------------------------------

const specialties = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
  "Gynecology",
  "Medicine",
  "Dentistry",
  "Psychiatry",
  "Ophthalmology",
];

const primaryButton =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 text-xs font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink hover:shadow-lg hover:shadow-teal-900/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 active:scale-[0.98]";

const pageButton =
  "inline-flex size-11 items-center justify-center rounded-xl border text-sm font-bold transition-all duration-300";

const pageIdle =
  "border-slate-200 bg-white text-slate-600 hover:-translate-y-0.5 hover:border-teal-600 hover:bg-teal-50 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-teal-950";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function getPageItems(current: number, total: number) {
  const pages = Array.from(
    { length: total },
    (_, index) => index + 1,
  ).filter(
    (page) =>
      total <= 7 ||
      page === 1 ||
      page === total ||
      Math.abs(page - current) <= 1,
  );

  const items: (number | string)[] = [];

  pages.forEach((page, index) => {
    const previous = pages[index - 1];

    if (previous !== undefined && page - previous === 2) {
      items.push(page - 1);
    } else if (previous !== undefined && page - previous > 2) {
      items.push(`gap-${page}`);
    }

    items.push(page);
  });

  return items;
}

function formatFee(fee?: number) {
  if (fee == null) return "Not listed";

  return `৳${fee.toLocaleString("en-BD")}`;
}

const initialOf = (name?: string) =>
  name?.replace(/^dr\.?\s+/i, "").charAt(0).toUpperCase() || "D";

// --------------------------------------------------
// Page
// --------------------------------------------------

export const instant = false;

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const filters = {
    search: params.search || "",
    specialization:
      params.specialization === "all"
        ? ""
        : params.specialization || "",
    minFee:
      params.minFee !== undefined && params.minFee !== ""
        ? Number(params.minFee)
        : undefined,
    maxFee:
      params.maxFee !== undefined && params.maxFee !== ""
        ? Number(params.maxFee)
        : undefined,
    location: params.location || "",
    sortBy: params.sortBy || "createdAt",
    sortOrder: params.sortOrder || "desc",
    page: Math.max(1, Number(params.page) || 1),
    limit: 9,
  };

  const result = await getDoctors(filters);

  const doctors: Doctor[] = result.doctors || [];
  const totalCount = result.count ?? doctors.length;

  const totalPages = result.totalPages ?? 1;
  const currentPage = result.currentPage ?? filters.page;

  const featured = doctors.slice(0, 3);

  const createPageUrl = (page: number) => {
    const query = new URLSearchParams();

    Object.entries({
      ...filters,
      page,
    }).forEach(([key, value]) => {
      if (
        value !== undefined &&
        value !== "" &&
        !(key === "specialization" && value === "all")
      ) {
        query.set(key, String(value));
      }
    });

    return `/doctors?${query.toString()}`;
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-white text-ink dark:bg-slate-950 dark:text-white">

      {/* HERO SECTION */}

      <section
        aria-labelledby="doctors-heading"
        className="relative isolate overflow-hidden bg-gradient-to-b from-surface via-white to-white px-4 pt-9 pb-24 sm:px-6 lg:px-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(15,118,110,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,118,110,0.055)_1px,transparent_1px)] bg-[size:42px_42px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-36 -top-36 -z-10 size-[390px] rounded-full bg-teal-300/20 blur-[100px]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-32 -z-10 size-[350px] rounded-full bg-sky-300/15 blur-[100px]"
        />

        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-12">

            {/* Hero Content */}

            <Reveal>
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-700/15 bg-white/90 px-3.5 py-2 text-[10px] font-bold tracking-[0.12em] text-teal-800 shadow-sm backdrop-blur-sm sm:text-xs">
                <ShieldCheck className="size-4" />
                CareSync Medical Network
              </div>

              <h1
                id="doctors-heading"
                className="mt-5 max-w-[680px] text-4xl leading-[1.12] font-extrabold tracking-tight text-ink sm:text-5xl lg:text-[48px] xl:text-[54px]"
              >
                Find the right doctor,{" "}
                <span className="bg-gradient-to-r from-teal-700 via-teal-600 to-sky-700 bg-clip-text text-transparent">
                  with confidence.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                Explore qualified specialists, compare consultation
                fees and clinic locations, and choose the right
                doctor for your healthcare needs.
              </p>

              {result.success && (
                <div className="mt-7 inline-flex items-center gap-3 rounded-2xl border border-teal-700/10 bg-white/85 px-4 py-3 shadow-sm backdrop-blur-sm">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <Stethoscope className="size-5" />
                  </span>

                  <span>
                    <span className="block text-2xl font-extrabold text-ink tabular-nums">
                      {totalCount}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      Specialists available for your search
                    </span>
                  </span>
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3">
                {[
                  "Verified specialists",
                  "Online consultations",
                  "Secure appointments",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 text-xs font-semibold text-slate-600"
                  >
                    <span className="flex size-5 items-center justify-center rounded-full bg-teal-100 text-teal-700">
                      <ShieldCheck className="size-3" />
                    </span>
                    {item}
                  </div>
                ))}
              </div>
            </Reveal>

            {/* Featured Doctors */}

            <div className="relative mx-auto flex w-full max-w-[470px] flex-col gap-4 lg:max-w-[450px] xl:max-w-[470px]">
              <div className="absolute -inset-5 -z-10 rounded-[36px] bg-gradient-to-br from-teal-100/70 via-white/40 to-sky-100/70 blur-2xl" />

              {featured.length > 0 ? (
                featured.map((doctor, index) => (
                  <Float
                    key={doctor.id}
                    delay={index * 0.8}
                    className={
                      index === 1
                        ? "mr-0 sm:mr-12"
                        : index === 2
                          ? "ml-0 sm:ml-12"
                          : ""
                    }
                  >
                    <div className="group flex items-center gap-4 rounded-[24px] border border-white/90 bg-white/90 p-3.5 shadow-xl shadow-ink/[0.08] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-teal-900/10">
                      <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-line to-brand-soft text-xl font-extrabold text-teal-800">
                        {doctor.user?.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={doctor.user.image}
                            alt=""
                            className="size-full object-cover"
                          />
                        ) : (
                          initialOf(doctor.user?.name)
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-ink">
                          {doctor.user?.name || "Doctor"}
                        </p>

                        <p className="mt-1 truncate text-xs text-slate-500">
                          {doctor.specialization || "Specialist"}
                        </p>
                      </div>

                      {doctor.isVerified && (
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                          <BadgeCheck className="size-5" />
                        </span>
                      )}
                    </div>
                  </Float>
                ))
              ) : (
                <div className="rounded-3xl border border-teal-100 bg-white/90 p-8 text-center shadow-xl">
                  <Stethoscope className="mx-auto size-9 text-teal-700" />
                  <p className="mt-3 text-sm font-bold text-ink">
                    Explore our specialist directory
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Find a doctor based on your healthcare needs.
                  </p>
                </div>
              )}

              <div className="flex items-center gap-3 self-center rounded-2xl border border-teal-100/80 bg-white/90 px-4 py-3 shadow-lg shadow-ink/[0.06] backdrop-blur sm:self-end">
                <span className="flex size-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <ShieldCheck className="size-5" />
                </span>

                <div>
                  <p className="text-xs font-bold text-ink">
                    Verification status
                  </p>
                  <p className="text-[10px] text-slate-500">
                    View each specialist&apos;s profile
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FILTER SECTION */}

      <section className="relative z-10 -mt-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-[26px] border border-teal-900/[0.07] bg-white p-2 shadow-[0_18px_60px_-25px_rgba(11,42,74,0.18)] dark:border-slate-800 dark:bg-slate-900">
            <DoctorFilters
              values={{
                search: filters.search,
                specialization: filters.specialization,
                location: filters.location,
                minFee: params.minFee || "",
                maxFee: params.maxFee || "",
                sort: `${filters.sortBy}:${filters.sortOrder}`,
              }}
              specialties={specialties}
              total={totalCount}
              success={Boolean(result.success)}
            />
          </div>
        </div>
      </section>

      {/* DOCTOR DIRECTORY */}

      <section
        aria-labelledby="directory-heading"
        className="px-4 pt-16 pb-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">

          {/* Section heading */}

          <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-teal-700 uppercase">
                <span className="h-px w-7 bg-teal-600" />
                Your Healthcare Partners
              </div>

              <h2
                id="directory-heading"
                className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
              >
                Meet Our{" "}
                <span className="bg-gradient-to-r from-teal-700 to-sky-700 bg-clip-text text-transparent">
                  Specialists
                </span>
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500">
                Find the right specialist by comparing qualifications,
                experience, clinic locations and consultation fees.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {result.success && (
                <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-teal-100 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <Users className="size-4 text-teal-700" />
                  <span className="text-xs font-bold text-ink dark:text-white">
                    Showing {doctors.length} of {totalCount}
                  </span>
                </div>
              )}

              <Link
                href="/ai-assistant"
                className="inline-flex w-fit items-center gap-2 rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-xs font-bold text-teal-800 shadow-sm transition-colors hover:border-teal-500 hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 dark:border-teal-900 dark:bg-teal-950/60 dark:text-teal-200 dark:hover:bg-teal-950"
              >
                <Sparkles className="size-4" />
                Ask AI Assistant
              </Link>
            </div>
          </div>

          {/* Error state */}

          {!result.success ? (
            <div
              role="alert"
              className="rounded-[28px] border border-red-200 bg-white px-5 py-16 text-center shadow-sm dark:border-red-900/50 dark:bg-slate-900"
            >
              <ErrorToast
                message={result.message || "Unable to load doctors."}
              />

              <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                <TriangleAlert className="size-8" />
              </span>

              <h3 className="mt-5 text-xl font-bold text-ink dark:text-white">
                Unable to Load Doctors
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {result.message || "Please try again later."}
              </p>

              <Link
                href={createPageUrl(filters.page)}
                className={`${primaryButton} mt-6`}
              >
                <RotateCcw className="size-4" />
                Try Again
              </Link>
            </div>
          ) : doctors.length === 0 ? (
            /* Empty state */

            <div className="rounded-[28px] border border-dashed border-teal-600/30 bg-white px-5 py-20 text-center shadow-sm dark:bg-slate-900">
              <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                <Stethoscope className="size-8" />
              </span>

              <h3 className="mt-5 text-xl font-bold text-ink dark:text-white">
                No Specialists Found
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                We couldn&apos;t find any specialists matching your
                current search. Try another specialty or remove some filters.
              </p>

              <Link
                href="/doctors"
                className={`${primaryButton} mt-6`}
              >
                View All Doctors
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (

            /* Doctor cards */

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor, index) => (
                <Reveal
                  key={doctor.id}
                  lift
                  delay={(index % 3) * 0.08}
                  className="h-full min-w-0"
                >
                  <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-slate-200/80 bg-white p-2 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">

                    {/* Doctor image */}

                    <div className="relative h-[205px] overflow-hidden rounded-[18px] bg-gradient-to-br from-line via-brand-soft to-brand-soft dark:from-slate-800 dark:via-slate-900 dark:to-teal-950">
                      {doctor.user?.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={doctor.user.image}
                          alt={doctor.user.name || "Doctor profile"}
                          loading="lazy"
                          className="size-full object-cover object-[center_20%] transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center">
                          <span className="flex size-20 items-center justify-center rounded-2xl border border-white/60 bg-white/50 text-4xl font-extrabold text-teal-800 shadow-lg backdrop-blur">
                            {initialOf(doctor.user?.name)}
                          </span>
                        </div>
                      )}

                      {/* Image overlay */}

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/35 to-transparent" />

                      {/* Verified badge */}

                      {doctor.isVerified && (
                        <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full border border-white/80 bg-white/95 px-2.5 py-1.5 text-[10px] font-bold text-teal-800 shadow-md backdrop-blur">
                          <BadgeCheck className="size-3.5" />
                          Verified Specialist
                        </span>
                      )}

                      {/* Experience */}

                      {doctor.experience != null && (
                        <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full border border-white/20 bg-ink/90 px-2.5 py-1.5 text-[10px] font-bold text-white shadow-md backdrop-blur">
                          <BriefcaseMedical className="size-3 text-teal-200" />
                          {doctor.experience} Years Experience
                        </span>
                      )}
                    </div>

                    {/* Doctor details */}

                    <div className="flex min-w-0 flex-1 flex-col px-2.5 pt-4 pb-2">

                      {/* Specialty */}

                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-teal-50 px-2.5 py-1 text-[9px] font-extrabold tracking-[0.1em] text-teal-800 uppercase dark:bg-teal-950 dark:text-teal-300">
                          {doctor.specialization || "Specialist"}
                        </span>

                        {doctor.isVerified && (
                          <span className="flex items-center gap-1 text-[9px] font-bold text-teal-700 dark:text-teal-300">
                            <ShieldCheck className="size-3" />
                            Trusted
                          </span>
                        )}
                      </div>

                      {/* Name */}

                      <h3
                        className="mt-2.5 truncate text-lg font-extrabold tracking-tight text-ink dark:text-white"
                        title={doctor.user?.name}
                      >
                        {doctor.user?.name || "Doctor"}
                      </h3>

                      {/* Qualifications */}

                      <ul className="mt-3 space-y-2.5 text-[11px] text-slate-600 dark:text-slate-300">
                        <li className="flex min-w-0 items-center gap-2.5">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-surface text-teal-700 dark:bg-slate-800 dark:text-teal-300">
                            <GraduationCap className="size-3.5" />
                          </span>
                          <span
                            className="min-w-0 truncate"
                            title={doctor.degree || "Degree not specified"}
                          >
                            {doctor.degree || "Degree not specified"}
                          </span>
                        </li>

                        <li className="flex min-w-0 items-center gap-2.5">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-surface text-teal-700 dark:bg-slate-800 dark:text-teal-300">
                            <BriefcaseMedical className="size-3.5" />
                          </span>
                          <span
                            className="min-w-0 truncate"
                            title={doctor.clinicName || "Clinic not specified"}
                          >
                            {doctor.clinicName || "Clinic not specified"}
                          </span>
                        </li>

                        <li className="flex min-w-0 items-center gap-2.5">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-surface text-teal-700 dark:bg-slate-800 dark:text-teal-300">
                            <MapPin className="size-3.5" />
                          </span>
                          <span
                            className="min-w-0 truncate"
                            title={doctor.clinicAddress || "Address not provided"}
                          >
                            {doctor.clinicAddress || "Address not provided"}
                          </span>
                        </li>
                      </ul>

                      {/* Fee and actions */}

                      <div className="mt-auto pt-4">
                        <div className="flex items-center justify-between gap-3 border-t border-dashed border-slate-200 pt-3 dark:border-slate-700">
                          <div>
                            <p className="text-[9px] font-semibold tracking-wide text-slate-400 uppercase">
                              Consultation fee
                            </p>
                            <p className="mt-1 text-lg font-extrabold text-ink tabular-nums dark:text-white">
                              {formatFee(doctor.consultationFee)}
                            </p>
                          </div>

                          <span className="flex size-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                            <Sparkles className="size-4" />
                          </span>
                        </div>

                        {/* Profile button and share */}

                        <div className="mt-3 flex gap-2">
                          <Link
                            href={`/doctors/${doctor.id}`}
                            className={`${primaryButton} group/button flex-1`}
                          >
                            View Profile
                            <ArrowRight className="size-3.5 transition-transform duration-300 group-hover/button:translate-x-1" />
                          </Link>

                          <ShareButton
                            id={doctor.id}
                            name={doctor.user?.name || "Doctor"}
                          />
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}

          {/* PAGINATION */}

          {result.success && totalPages > 1 && (
            <nav
              aria-label="Doctor list pages"
              className="mt-14 flex flex-wrap items-center justify-center gap-2"
            >
              {currentPage > 1 && (
                <Link
                  href={createPageUrl(currentPage - 1)}
                  aria-label="Previous page"
                  className={`${pageButton} ${pageIdle}`}
                >
                  <ChevronLeft className="size-4" />
                </Link>
              )}

              {getPageItems(currentPage, totalPages).map((item) =>
                typeof item === "string" ? (
                  <span
                    key={item}
                    className="px-2 text-sm font-bold text-slate-400"
                  >
                    ...
                  </span>
                ) : (
                  <Link
                    key={item}
                    href={createPageUrl(item)}
                    aria-label={`Page ${item}`}
                    aria-current={
                      item === currentPage ? "page" : undefined
                    }
                    className={`${pageButton} ${
                      item === currentPage
                        ? "border-transparent bg-ink text-white shadow-lg shadow-ink/15 dark:bg-teal-700"
                        : pageIdle
                    }`}
                  >
                    {item}
                  </Link>
                ),
              )}

              {currentPage < totalPages && (
                <Link
                  href={createPageUrl(currentPage + 1)}
                  aria-label="Next page"
                  className={`${pageButton} ${pageIdle}`}
                >
                  <ChevronRight className="size-4" />
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>
    </main>
  );
}
