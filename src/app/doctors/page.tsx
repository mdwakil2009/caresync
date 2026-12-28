import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseMedical,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  House,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
  TriangleAlert,
} from "lucide-react";

import { getDoctors } from "@/lib/actions/dashboard/operator.action";
import { DoctorFilters, ErrorToast, Float, Reveal, ShareButton } from "./doctors-client";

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

function getPageItems(current: number, total: number) {
  const pages = Array.from({ length: total }, (_, index) => index + 1).filter(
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

const primaryButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#0F5C5A] px-5 text-sm font-semibold text-white transition hover:bg-[#0B4644] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 active:scale-[0.98]";

const pageButton =
  "inline-flex h-11 min-w-11 items-center justify-center rounded-2xl border px-3 text-sm font-semibold transition";

const pageIdle =
  "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900";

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

  const totalPages = result.totalPages ?? 1;
  const currentPage = result.currentPage ?? filters.page;
  const featured = doctors.slice(0, 3);

  return (
    <main className="min-h-screen overflow-x-clip bg-[#F5F9F8] text-[#12343B] dark:bg-slate-950 dark:text-white">
      {/* Hero */}
      <section className="relative isolate overflow-hidden px-4 pt-6 pb-24 sm:px-6 lg:px-8">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-[#E3F4F1] via-[#F5F9F8] to-[#FFF4E8] dark:from-[#0B2A2E] dark:via-slate-950 dark:to-slate-950" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(15,92,90,0.14)_1px,transparent_0)] [background-size:24px_24px]" />
          <div className="absolute -top-24 right-1/4 size-96 rounded-full bg-teal-300/30 blur-3xl dark:bg-teal-700/20" />
        </div>

        <div className="mx-auto max-w-7xl">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-teal-900/10 bg-white/80 px-4 text-sm font-semibold backdrop-blur transition hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900/80"
          >
            <House className="size-4" aria-hidden="true" />
            Back to Home
          </Link>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
            <Reveal>
              <p className="inline-flex items-center gap-2 rounded-full bg-[#12343B] px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-teal-200 uppercase">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                CareSync Medical Network
              </p>
              <h1 className="mt-5 text-4xl leading-[1.08] font-bold tracking-tight sm:text-6xl">
                Find the right doctor,{" "}
                <span className="bg-gradient-to-r from-[#0F766E] to-[#0E9F93] bg-clip-text text-transparent">
                  with confidence.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
                Search by specialty, clinic or fee and view each doctor&apos;s
                qualifications before you decide.
              </p>
              {result.success && (
                <p className="mt-6 flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <span className="text-3xl font-bold text-[#0F5C5A] tabular-nums dark:text-teal-300">
                    {totalCount}
                  </span>
                  specialists available for your search
                </p>
              )}
            </Reveal>

            {/* Real doctors from the current results */}
            <div className="hidden flex-col gap-4 lg:flex" aria-hidden="true">
              {featured.map((doctor, index) => (
                <Float
                  key={doctor.id}
                  delay={index * 0.8}
                  className={index === 1 ? "mr-14" : "ml-14"}
                >
                  <div className="flex items-center gap-4 rounded-3xl border border-white bg-white/85 p-4 shadow-xl shadow-teal-900/10 backdrop-blur dark:border-slate-800 dark:bg-slate-900/85">
                    <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-teal-100 text-xl font-bold text-teal-800">
                      {doctor.user?.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={doctor.user.image} alt="" className="size-full object-cover" />
                      ) : (
                        initialOf(doctor.user?.name)
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {doctor.user?.name || "Doctor"}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {doctor.specialization || "Specialist"}
                      </p>
                    </div>
                    {doctor.isVerified && (
                      <BadgeCheck className="ml-auto size-5 shrink-0 text-teal-600" />
                    )}
                  </div>
                </Float>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <div className="relative z-10 -mt-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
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

      {/* Directory */}
      <section aria-labelledby="directory-heading" className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="directory-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">
                Meet Our Specialists
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Compare experience, location and fee at a glance.
              </p>
            </div>
            {result.success && (
              <p className="rounded-full border border-teal-900/10 bg-white px-4 py-2 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900">
                Showing {doctors.length} of {totalCount}
              </p>
            )}
          </div>

          {!result.success ? (
            <div role="alert" className="rounded-3xl border border-red-200 bg-white px-5 py-16 text-center dark:border-red-900/50 dark:bg-slate-900">
              <ErrorToast message={result.message || "Unable to load doctors."} />
              <TriangleAlert className="mx-auto size-10 text-red-500" />
              <h3 className="mt-4 text-xl font-bold">Unable to Load Doctors</h3>
              <p className="mt-2 text-sm text-slate-500">
                {result.message || "Please try again later."}
              </p>
              <Link href={createPageUrl(filters.page)} className={`${primaryButton} mt-6`}>
                <RotateCcw className="size-4" />
                Try Again
              </Link>
            </div>
          ) : doctors.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-teal-600/30 bg-white px-5 py-16 text-center dark:bg-slate-900">
              <Stethoscope className="mx-auto size-12 text-teal-600" />
              <h3 className="mt-4 text-xl font-bold">No Specialists Found</h3>
              <p className="mt-2 text-sm text-slate-500">
                Try another specialty or remove some filters.
              </p>
              <Link href="/doctors" className={`${primaryButton} mt-6`}>
                View All Doctors
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor, index) => (
                <Reveal key={doctor.id} lift delay={(index % 3) * 0.08} className="h-full">
                  <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white p-2.5 shadow-sm transition-shadow duration-300 hover:shadow-2xl hover:shadow-teal-900/15 dark:border-slate-800 dark:bg-slate-900">
                    <div className="relative h-60 overflow-hidden rounded-3xl bg-gradient-to-br from-[#D5EFEA] to-[#FFEBD6] dark:from-slate-800 dark:to-teal-950">
                      {doctor.user?.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={doctor.user.image}
                          alt={doctor.user.name || "Doctor profile"}
                          loading="lazy"
                          className="size-full object-cover object-[center_20%] transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-7xl font-bold text-[#0F5C5A]/70 dark:text-teal-300">
                          {initialOf(doctor.user?.name)}
                        </div>
                      )}
                      {doctor.isVerified && (
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-bold text-teal-800 shadow">
                          <BadgeCheck className="size-3.5" aria-hidden="true" />
                          Verified
                        </span>
                      )}
                      {doctor.experience != null && (
                        <span className="absolute right-3 bottom-3 rounded-full bg-[#12343B]/90 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur">
                          {doctor.experience} yrs experience
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col px-3 pt-4 pb-2">
                      <p className="text-[11px] font-bold tracking-wider text-teal-700 uppercase dark:text-teal-300">
                        {doctor.specialization || "Specialist"}
                      </p>
                      <h3 className="mt-1 truncate text-xl font-bold tracking-tight" title={doctor.user?.name}>
                        {doctor.user?.name || "Doctor"}
                      </h3>

                      <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                        {[
                          { icon: GraduationCap, text: doctor.degree || "Degree not specified" },
                          { icon: BriefcaseMedical, text: doctor.clinicName || "Clinic not specified" },
                          { icon: MapPin, text: doctor.clinicAddress || "Address not provided" },
                        ].map(({ icon: Icon, text }, row) => (
                          <li key={row} className="flex items-center gap-2.5">
                            <Icon className="size-4 shrink-0 text-teal-600" aria-hidden="true" />
                            <span className="truncate" title={text}>{text}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-auto pt-5">
                        <div className="flex items-baseline justify-between border-t border-dashed border-slate-200 pt-4 dark:border-slate-700">
                          <span className="text-xs text-slate-500">Consultation fee</span>
                          <span className="text-xl font-bold tabular-nums">
                            {formatFee(doctor.consultationFee)}
                          </span>
                        </div>
                        <div className="mt-3 flex gap-2">
                          <Link href={`/doctors/${doctor.id}`} className={`${primaryButton} flex-1`}>
                            View Profile
                            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                          </Link>
                          <ShareButton id={doctor.id} name={doctor.user?.name || "Doctor"} />
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}

          {result.success && totalPages > 1 && (
            <nav aria-label="Doctor list pages" className="mt-12 flex flex-wrap items-center justify-center gap-2">
              {currentPage > 1 && (
                <Link href={createPageUrl(currentPage - 1)} aria-label="Previous page" className={`${pageButton} ${pageIdle}`}>
                  <ChevronLeft className="size-4" />
                </Link>
              )}
              {getPageItems(currentPage, totalPages).map((item) =>
                typeof item === "string" ? (
                  <span key={item} className="px-1 text-slate-400">…</span>
                ) : (
                  <Link
                    key={item}
                    href={createPageUrl(item)}
                    aria-label={`Page ${item}`}
                    aria-current={item === currentPage ? "page" : undefined}
                    className={`${pageButton} ${
                      item === currentPage
                        ? "border-transparent bg-[#12343B] text-white dark:bg-teal-700"
                        : pageIdle
                    }`}
                  >
                    {item}
                  </Link>
                ),
              )}
              {currentPage < totalPages && (
                <Link href={createPageUrl(currentPage + 1)} aria-label="Next page" className={`${pageButton} ${pageIdle}`}>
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
