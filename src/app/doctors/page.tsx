
import Link from "next/link";
import {
  BadgeCheck,
  BriefcaseMedical,
  ChevronLeft,
  ChevronRight,
  Clock3,
  GraduationCap,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Stethoscope,
  TriangleAlert,
  Wallet,
} from "lucide-react";



import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getDoctors } from "@/lib/actions/dashboard/operator.action";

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

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] focus-visible:ring-offset-2";

const inputClass =
  "h-9 w-full rounded-lg border border-slate-200 bg-[#F8FAFB] pl-9 pr-3 text-xs text-[#193F5B] outline-none transition-all duration-300 placeholder:text-slate-400 hover:border-[#378A88]/60 focus:border-[#378A88] focus:bg-white focus:ring-2 focus:ring-[#378A88]/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white";

const labelClass =
  "mb-1.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-300";

const selectTriggerClass =
  "h-9 w-full rounded-lg border-slate-200 bg-[#F8FAFB] px-3 text-xs text-[#193F5B] shadow-none transition-all duration-300 hover:border-[#378A88]/60 dark:border-slate-700 dark:bg-slate-800 dark:text-white";

const selectContentClass =
  "z-[100] rounded-xl border-slate-200 bg-white text-[#193F5B] shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-white";

const selectItemClass =
  "cursor-pointer text-xs focus:bg-[#EAF3F3] focus:text-[#193F5B]";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#193F5B] font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#2C706E] hover:shadow-lg active:translate-y-0 active:scale-[0.98]";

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

// Search page driven by `searchParams` and an uncached API fetch — it renders
// per request, so it is opted out of static-shell/instant validation.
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

  return (
    <main className="min-h-screen overflow-hidden bg-[#F4F7F8] dark:bg-slate-950">
      {/* Premium motion styles */}
      <style>{`
        @keyframes csFadeUp {
          from {
            opacity: 0;
            transform: translate3d(0, 24px, 0);
            filter: blur(5px);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
            filter: blur(0);
          }
        }

        @keyframes csFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes csFloat {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -13px, 0); }
        }

        @keyframes csBackgroundZoom {
          from { transform: scale(1.08); }
          to { transform: scale(1); }
        }

        @keyframes csGlow {
          0%, 100% { opacity: .35; }
          50% { opacity: .7; }
        }

        .cs-hero-bg {
          animation: csBackgroundZoom 1.8s cubic-bezier(.2,.7,.2,1) both;
        }

        .cs-reveal {
          animation: csFadeUp .8s cubic-bezier(.2,.7,.2,1) both;
        }

        .cs-reveal-delay-1 { animation-delay: .12s; }
        .cs-reveal-delay-2 { animation-delay: .24s; }
        .cs-reveal-delay-3 { animation-delay: .36s; }

        .cs-float {
          animation: csFloat 7s ease-in-out infinite;
        }

        .cs-glow {
          animation: csGlow 5s ease-in-out infinite;
        }

        .cs-card {
          opacity: 0;
          animation: csFadeUp .75s cubic-bezier(.2,.7,.2,1) forwards;
          animation-delay: var(--card-delay, 0ms);
        }

        .cs-card-image img {
          transition: transform .8s cubic-bezier(.2,.7,.2,1);
        }

        .cs-card:hover .cs-card-image img {
          transform: scale(1.065);
        }

        .cs-card:hover .cs-card-image {
          box-shadow: inset 0 0 0 1px rgba(55,138,136,.15);
        }

        @media (prefers-reduced-motion: reduce) {
          .cs-hero-bg,
          .cs-reveal,
          .cs-float,
          .cs-glow,
          .cs-card {
            animation: none !important;
            opacity: 1 !important;
            filter: none !important;
            transform: none !important;
          }

          .cs-card-image img {
            transition: none !important;
          }
        }
      `}</style>

      {/* ==========================================
          1. PREMIUM HERO SECTION
      =========================================== */}

      <section className="relative isolate overflow-hidden bg-[#102C41] px-4 py-9 sm:px-6 sm:py-11 lg:px-8">
        <div
          aria-hidden="true"
          className="cs-hero-bg absolute inset-0 -z-20 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1775947933085-30050ddad6b3?q=80&w=2070&auto=format&fit=crop')",
          }}
        />

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#102C41]/95 via-[#193F5B]/90 to-[#193F5B]/65" />

        <div className="cs-glow absolute -right-20 -top-24 -z-10 h-64 w-64 rounded-full bg-[#378A88]/25 blur-[90px]" />
        <div className="cs-float absolute -bottom-32 left-1/3 -z-10 h-60 w-60 rounded-full bg-teal-300/10 blur-[80px]" />

        <div className="relative mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="cs-reveal max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold text-teal-100 backdrop-blur-md">
                <ShieldCheck size={13} />
                CareSync Medical Network
              </div>

              <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
                Find Your Trusted{" "}
                <span className="text-[#A8DCD5]">Doctor</span>
              </h1>

              <p className="mt-2 max-w-lg text-xs leading-6 text-slate-200 sm:text-sm">
                Connect with verified medical specialists and find the right
                care for a healthier tomorrow.
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-white/90">
                  <BadgeCheck size={14} className="text-[#A8DCD5]" />
                  Verified Specialists
                </span>

                <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-white/90">
                  <ShieldCheck size={14} className="text-[#A8DCD5]" />
                  Trusted Healthcare
                </span>
              </div>
            </div>

            {/* Specialist Statistics */}
            <div className="cs-reveal cs-reveal-delay-2 cs-float flex w-fit items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3 shadow-xl backdrop-blur-xl">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#2C706E]">
                <BriefcaseMedical size={20} />
              </div>

              <div>
                <p className="text-xl font-bold text-white">
                  {result.success ? totalCount : "—"}
                </p>
                <p className="text-[10px] text-slate-200">
                  Available Specialists
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          2. SEARCH & FILTER SECTION
      =========================================== */}

      <section
        aria-labelledby="filter-heading"
        className="cs-reveal cs-reveal-delay-1 relative z-20 -mt-4 px-4 sm:px-6 lg:px-8"
      >
        <form
          action="/doctors"
          method="GET"
          role="search"
          className="mx-auto max-w-7xl overflow-visible rounded-xl border border-slate-200/80 bg-white shadow-[0_12px_40px_-18px_rgba(25,63,91,0.20)] transition-shadow duration-500 hover:shadow-[0_18px_48px_-18px_rgba(25,63,91,0.25)] dark:border-slate-800 dark:bg-slate-900"
        >
          {/* Filter Header */}
          <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:px-5 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#378A88]/10 text-[#2C706E]">
                <SlidersHorizontal size={16} />
              </div>

              <div>
                <h2
                  id="filter-heading"
                  className="text-sm font-bold text-[#193F5B] dark:text-white"
                >
                  Find Your Specialist
                </h2>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Search and refine your doctor preferences.
                </p>
              </div>
            </div>

            <Link
              href="/doctors"
              className={`inline-flex w-fit items-center gap-1.5 text-[11px] font-semibold text-[#2C706E] transition-all duration-300 hover:gap-2 hover:text-[#193F5B] ${focusRing}`}
            >
              <RotateCcw size={13} />
              Reset Filters
            </Link>
          </div>

          {/* Main Filters */}
          <div className="space-y-3.5 p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
              {/* Search */}
              <div className="sm:col-span-2 lg:col-span-4">
                <label htmlFor="search" className={labelClass}>
                  Doctor / Specialty
                </label>

                <div className="relative">
                  <Search
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#378A88]"
                  />

                  <input
                    id="search"
                    name="search"
                    type="search"
                    defaultValue={filters.search}
                    placeholder="Search doctor or specialty..."
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Medical Department */}
              <div className="lg:col-span-3">
                <label htmlFor="specialization" className={labelClass}>
                  Medical Department
                </label>

                <div className="relative">
                  <Stethoscope
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-[#378A88]"
                  />

                  <Select
                    name="specialization"
                    defaultValue={filters.specialization || "all"}
                  >
                    <SelectTrigger
                      id="specialization"
                      className={`${selectTriggerClass} pl-9 ${focusRing}`}
                    >
                      <SelectValue placeholder="All Departments" />
                    </SelectTrigger>

                    <SelectContent
                      position="popper"
                      side="bottom"
                      sideOffset={5}
                      avoidCollisions={false}
                      className={`${selectContentClass} max-h-[250px] overflow-y-auto overscroll-contain`}
                    >
                      <SelectItem value="all" className={selectItemClass}>
                        All Departments
                      </SelectItem>

                      {specialties.map((specialty) => (
                        <SelectItem
                          key={specialty}
                          value={specialty}
                          className={`${selectItemClass} py-2`}
                        >
                          <span className="flex items-center gap-2">
                            <Stethoscope
                              size={13}
                              className="text-[#378A88]"
                            />
                            {specialty}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Location */}
              <div className="lg:col-span-5">
                <label htmlFor="location" className={labelClass}>
                  Clinic / Location
                </label>

                <div className="relative">
                  <MapPin
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#378A88]"
                  />

                  <input
                    id="location"
                    name="location"
                    defaultValue={filters.location}
                    placeholder="Enter clinic or city..."
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Advanced Filters */}
            <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3.5 sm:grid-cols-2 lg:grid-cols-12 dark:border-slate-800">
              {/* Minimum Fee */}
              <div className="lg:col-span-2">
                <label htmlFor="minFee" className={labelClass}>
                  Minimum Fee (৳)
                </label>

                <div className="relative">
                  <Wallet
                    size={13}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#378A88]"
                  />

                  <input
                    id="minFee"
                    name="minFee"
                    type="number"
                    min="0"
                    defaultValue={params.minFee}
                    placeholder="Minimum"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Maximum Fee */}
              <div className="lg:col-span-2">
                <label htmlFor="maxFee" className={labelClass}>
                  Maximum Fee (৳)
                </label>

                <div className="relative">
                  <Wallet
                    size={13}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#378A88]"
                  />

                  <input
                    id="maxFee"
                    name="maxFee"
                    type="number"
                    min="0"
                    defaultValue={params.maxFee}
                    placeholder="Maximum"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Sort By */}
              <div className="lg:col-span-3">
                <label className={labelClass}>Sort By</label>

                <Select name="sortBy" defaultValue={filters.sortBy}>
                  <SelectTrigger className={selectTriggerClass}>
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>

                  <SelectContent
                    position="popper"
                    side="bottom"
                    className={selectContentClass}
                  >
                    <SelectItem value="createdAt" className={selectItemClass}>
                      Date Joined
                    </SelectItem>
                    <SelectItem
                      value="consultationFee"
                      className={selectItemClass}
                    >
                      Consultation Fee
                    </SelectItem>
                    <SelectItem value="experience" className={selectItemClass}>
                      Experience
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Sort Order */}
              <div className="lg:col-span-3">
                <label className={labelClass}>Sort Order</label>

                <Select name="sortOrder" defaultValue={filters.sortOrder}>
                  <SelectTrigger className={selectTriggerClass}>
                    <SelectValue placeholder="Sort order" />
                  </SelectTrigger>

                  <SelectContent
                    position="popper"
                    side="bottom"
                    className={selectContentClass}
                  >
                    <SelectItem value="desc" className={selectItemClass}>
                      Highest / Newest First
                    </SelectItem>
                    <SelectItem value="asc" className={selectItemClass}>
                      Lowest / Oldest First
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Search Button */}
              <div className="flex items-end lg:col-span-2">
                <button
                  type="submit"
                  className={`${primaryButton} ${focusRing} h-9 w-full px-3 text-xs`}
                >
                  <Search size={14} />
                  Search
                </button>
              </div>
            </div>
          </div>
        </form>
      </section>

      {/* ==========================================
          3. DOCTOR DIRECTORY
      =========================================== */}

      <section
        aria-labelledby="directory-heading"
        className="px-4 pb-12 pt-8 sm:px-6 sm:pt-9 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          {/* Directory Header */}
          <div className="cs-reveal mb-5 flex flex-col justify-between gap-3 border-b border-[#193F5B]/10 pb-4 sm:flex-row sm:items-end dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-1 w-5 rounded-full bg-[#378A88]" />

                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#2C706E]">
                  CareSync Medical Network
                </p>
              </div>

              <h2
                id="directory-heading"
                className="mt-1.5 text-xl font-bold tracking-tight text-[#193F5B] sm:text-2xl dark:text-white"
              >
                Meet Our Specialists
              </h2>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Explore qualified doctors and find the right specialist for
                you.
              </p>
            </div>

            {result.success && (
              <div className="cs-reveal cs-reveal-delay-2 flex w-fit items-center gap-2 rounded-lg border border-[#378A88]/15 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#378A88]/10 text-[#2C706E]">
                  <Stethoscope size={14} />
                </div>

                <div>
                  <p className="text-xs font-bold text-[#193F5B] dark:text-white">
                    {doctors.length} Doctors
                  </p>
                  <p className="text-[9px] text-slate-500">
                    of {totalCount} specialists
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* API ERROR */}
          {!result.success ? (
            <div className="cs-reveal rounded-xl border border-red-200 bg-white px-5 py-12 text-center dark:border-red-900/50 dark:bg-slate-900">
              <TriangleAlert
                size={30}
                className="mx-auto text-red-500"
              />

              <h3 className="mt-3 text-lg font-bold text-[#193F5B] dark:text-white">
                Unable to Load Doctors
              </h3>

              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {result.message || "Please try again later."}
              </p>

              <Link
                href={createPageUrl(filters.page)}
                className={`${primaryButton} mt-5 h-10 px-5 text-xs`}
              >
                <RotateCcw size={14} />
                Try Again
              </Link>
            </div>
          ) : doctors.length === 0 ? (
            /* EMPTY STATE */
            <div className="cs-reveal rounded-xl border border-dashed border-[#378A88]/30 bg-white px-5 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#378A88]/10 text-[#2C706E]">
                <Stethoscope size={24} />
              </div>

              <h3 className="mt-4 text-lg font-bold text-[#193F5B] dark:text-white">
                No Specialists Found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-slate-500 dark:text-slate-400">
                We couldn&apos;t find any doctors matching your search. Try
                adjusting your filters or searching another specialty.
              </p>

              <Link
                href="/doctors"
                className={`${primaryButton} mt-5 h-10 px-5 text-xs`}
              >
                View All Doctors
              </Link>
            </div>
          ) : (
            /* ======================================
                4. PREMIUM ANIMATED DOCTOR CARDS
            ======================================= */
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor, index) => (
                <article
                  key={doctor.id}
                  style={
                    {
                      "--card-delay": `${index * 100}ms`,
                    } as React.CSSProperties
                  }
                  className="cs-card group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-[0_4px_20px_-12px_rgba(25,63,91,0.15)] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#378A88]/40 hover:shadow-[0_18px_38px_-16px_rgba(25,63,91,0.25)] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-[#378A88]/50"
                >
                  {/* Doctor Image */}
                  <div className="cs-card-image relative h-44 overflow-hidden rounded-lg bg-gradient-to-br from-[#EDF5F5] via-[#E5F0F1] to-[#DCEBEC] sm:h-48 lg:h-44 xl:h-48">
                    {doctor.user?.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={doctor.user.image}
                        alt={doctor.user.name || "Doctor profile"}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-[#378A88] to-[#193F5B] text-3xl font-bold text-white shadow-xl transition-transform duration-500 group-hover:scale-105">
                          {doctor.user?.name
                            ?.replace(/^dr\.?\s+/i, "")
                            .charAt(0)
                            .toUpperCase() || "D"}
                        </div>
                      </div>
                    )}

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#193F5B]/20 to-transparent" />

                    {/* Department */}
                    <div className="absolute left-2.5 top-2.5">
                      <span className="inline-flex items-center gap-1 rounded-md border border-white/80 bg-white/95 px-2 py-1 text-[9px] font-bold text-[#193F5B] shadow-sm backdrop-blur-md">
                        <Stethoscope
                          size={11}
                          className="text-[#378A88]"
                        />
                        {doctor.specialization || "Specialist"}
                      </span>
                    </div>

                    {/* Verified */}
                    {doctor.isVerified && (
                      <div className="absolute bottom-2.5 right-2.5">
                        <span className="inline-flex items-center gap-1 rounded-md border border-white/20 bg-[#193F5B]/90 px-2 py-1 text-[9px] font-semibold text-white shadow-lg backdrop-blur-md">
                          <BadgeCheck
                            size={12}
                            className="text-[#A8DCD5]"
                          />
                          Verified
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Doctor Information */}
                  <div className="flex flex-1 flex-col px-2 pb-2 pt-3">
                    {/* Name */}
                    <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
                      <div className="flex items-center gap-1.5">
                        <h3
                          title={doctor.user?.name}
                          className="min-w-0 truncate text-sm font-bold tracking-tight text-[#193F5B] transition-colors duration-300 group-hover:text-[#2C706E] dark:text-white"
                        >
                          {doctor.user?.name || "Doctor"}
                        </h3>

                        {doctor.isVerified && (
                          <BadgeCheck
                            size={15}
                            className="shrink-0 text-[#378A88]"
                          />
                        )}
                      </div>

                      <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                        <GraduationCap
                          size={13}
                          className="shrink-0 text-[#378A88]"
                        />
                        <span className="truncate">
                          {doctor.degree || "Medical Specialist"}
                        </span>
                      </div>
                    </div>

                    {/* Doctor Details */}
                    <div className="mt-3 space-y-2.5">
                      {/* Clinic */}
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#378A88]/10 text-[#2C706E] transition-all duration-300 group-hover:bg-[#378A88] group-hover:text-white">
                          <BriefcaseMedical size={13} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                            Hospital / Clinic
                          </p>
                          <p
                            title={doctor.clinicName}
                            className="mt-0.5 truncate text-[10px] font-semibold text-slate-700 dark:text-slate-200"
                          >
                            {doctor.clinicName || "Not specified"}
                          </p>
                        </div>
                      </div>

                      {/* Location */}
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#378A88]/10 text-[#2C706E] transition-all duration-300 group-hover:bg-[#378A88] group-hover:text-white">
                          <MapPin size={13} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                            Location
                          </p>
                          <p
                            title={doctor.clinicAddress}
                            className="mt-0.5 truncate text-[10px] font-semibold text-slate-700 dark:text-slate-200"
                          >
                            {doctor.clinicAddress || "Address not provided"}
                          </p>
                        </div>
                      </div>

                      {/* Experience */}
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#378A88]/10 text-[#2C706E] transition-all duration-300 group-hover:bg-[#378A88] group-hover:text-white">
                          <Clock3 size={13} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                            Experience
                          </p>
                          <p className="mt-0.5 text-[10px] font-semibold text-slate-700 dark:text-slate-200">
                            {doctor.experience != null
                              ? `${doctor.experience} Years of Experience`
                              : "Not specified"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Fee & Button */}
                    <div className="mt-auto pt-3">
                      <div className="flex items-center justify-between rounded-lg border border-[#378A88]/15 bg-[#F3F8F8] px-3 py-2.5 transition-colors duration-300 group-hover:border-[#378A88]/35 dark:border-slate-700 dark:bg-slate-800/70">
                        <div>
                          <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Consultation Fee
                          </p>
                          <p className="mt-0.5 text-base font-bold text-[#193F5B] dark:text-white">
                            {formatFee(doctor.consultationFee)}
                          </p>
                        </div>

                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#378A88] shadow-sm transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105 dark:bg-slate-700">
                          <Wallet size={16} />
                        </div>
                      </div>

                      {/* Single Action Button */}
                      <Link
                        href={`/doctors/${doctor.id}`}
                        className={`${primaryButton} ${focusRing} mt-3 h-9 w-full px-3 text-[11px]`}
                      >
                        View Doctor Details
                        <ChevronRight
                          size={15}
                          className="transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* ======================================
              5. PREMIUM PAGINATION
          ======================================= */}

          {result.success && result.totalPages > 1 && (
            <nav
              aria-label="Doctor list pages"
              className="cs-reveal mt-8 flex flex-wrap items-center justify-center gap-1.5"
            >
              {/* Previous */}
              {result.currentPage > 1 ? (
                <Link
                  href={createPageUrl(result.currentPage - 1)}
                  aria-label="Previous page"
                  className={`inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#193F5B] transition-all duration-300 hover:-translate-x-0.5 hover:border-[#378A88] hover:bg-[#EAF3F3] dark:border-slate-700 dark:bg-slate-900 dark:text-white ${focusRing}`}
                >
                  <ChevronLeft size={15} />
                  <span className="hidden sm:inline">Previous</span>
                </Link>
              ) : (
                <span className="inline-flex h-9 cursor-not-allowed items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-400 opacity-50">
                  <ChevronLeft size={15} />
                  <span className="hidden sm:inline">Previous</span>
                </span>
              )}

              {/* Page Numbers */}
              {getPageItems(result.currentPage, result.totalPages).map(
                (item) =>
                  typeof item === "string" ? (
                    <span
                      key={item}
                      className="px-1 text-xs text-slate-400"
                    >
                      ...
                    </span>
                  ) : (
                    <Link
                      key={item}
                      href={createPageUrl(item)}
                      aria-label={`Page ${item}`}
                      aria-current={
                        item === result.currentPage ? "page" : undefined
                      }
                      className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition-all duration-300 hover:-translate-y-0.5 ${
                        item === result.currentPage
                          ? "border-[#193F5B] bg-[#193F5B] text-white shadow-md shadow-[#193F5B]/20"
                          : "border-slate-200 bg-white text-[#193F5B] hover:border-[#378A88] hover:bg-[#EAF3F3] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      } ${focusRing}`}
                    >
                      {item}
                    </Link>
                  ),
              )}

              {/* Next */}
              {result.currentPage < result.totalPages ? (
                <Link
                  href={createPageUrl(result.currentPage + 1)}
                  aria-label="Next page"
                  className={`inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#193F5B] transition-all duration-300 hover:translate-x-0.5 hover:border-[#378A88] hover:bg-[#EAF3F3] dark:border-slate-700 dark:bg-slate-900 dark:text-white ${focusRing}`}
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight size={15} />
                </Link>
              ) : (
                <span className="inline-flex h-9 cursor-not-allowed items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-400 opacity-50">
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight size={15} />
                </span>
              )}
            </nav>
          )}
        </div>
      </section>
    </main>
  );
}
