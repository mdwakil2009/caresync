import type { CSSProperties } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  BriefcaseMedical,
  ChevronLeft,
  ChevronRight,
  Clock3,
  GraduationCap,
  HeartPulse,
  House,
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
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950";

const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-[#F4F7F8]/70 pl-10 pr-3 text-base text-[#193F5B] outline-none transition-all duration-300 placeholder:text-slate-400 hover:border-[#378A88]/60 focus:border-[#378A88] focus:bg-white focus:ring-4 focus:ring-[#378A88]/15 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800";

const labelClass =
  "mb-2 block text-xs font-semibold text-[#193F5B]/80 dark:text-slate-300";

const inputIconClass =
  "pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-[#378A88]";

// data-[size=default]:h-11 overrides the fixed height in newer shadcn triggers
const selectTriggerClass =
  "h-11 w-full rounded-xl border-slate-200 bg-[#F4F7F8]/70 px-3.5 text-sm text-[#193F5B] shadow-none transition-all duration-300 data-[size=default]:h-11 hover:border-[#378A88]/60 focus-visible:border-[#378A88] focus-visible:ring-4 focus-visible:ring-[#378A88]/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white";

const selectContentClass =
  "z-[100] max-h-[min(280px,var(--radix-select-content-available-height))] overflow-y-auto overscroll-contain rounded-xl border-slate-200 bg-white p-1 text-[#193F5B] shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-white";

const selectItemClass =
  "cursor-pointer rounded-lg py-2.5 text-sm focus:bg-[#A8DCD5]/30 focus:text-[#193F5B] dark:focus:bg-slate-800 dark:focus:text-white";

// Navy at rest, slides to teal on hover
const primaryButton =
  "group/btn inline-flex items-center justify-center gap-2 rounded-xl bg-[linear-gradient(110deg,#193F5B_0%,#193F5B_45%,#2C706E_75%,#2C706E_100%)] bg-[length:240%_100%] bg-left font-semibold text-white shadow-md shadow-[#193F5B]/15 transition-all duration-500 hover:-translate-y-0.5 hover:bg-right hover:shadow-lg hover:shadow-[#2C706E]/25 active:translate-y-0 active:scale-[0.98] dark:ring-1 dark:ring-inset dark:ring-white/10";

const pageButton =
  "inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition-all duration-300";

const pageButtonIdle =
  "border-slate-200 bg-white text-[#193F5B] hover:-translate-y-0.5 hover:border-[#378A88] hover:bg-[#A8DCD5]/20 hover:shadow-md active:translate-y-0 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800";

const pageButtonDisabled =
  "cursor-not-allowed border-slate-200 text-slate-400 opacity-50 dark:border-slate-800";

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

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof MapPin;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#378A88]/10 text-[#2C706E] transition-all duration-300 group-hover:bg-[#2C706E] group-hover:text-white dark:text-[#A8DCD5]">
        <Icon size={16} aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </dt>
        <dd
          title={value}
          className="truncate text-[13px] font-semibold text-[#193F5B] dark:text-slate-100"
        >
          {value}
        </dd>
      </div>
    </div>
  );
}

const pageStyles = `
  @keyframes csFadeUp {
    from { opacity: 0; transform: translate3d(0, 20px, 0); }
    to { opacity: 1; transform: translate3d(0, 0, 0); }
  }
  @keyframes csZoom {
    from { transform: scale(1.09); }
    to { transform: scale(1); }
  }
  @keyframes csFloat {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-7px); }
  }
  @keyframes csDrift {
    from { transform: translate3d(0, 0, 0) scale(1); }
    to { transform: translate3d(-40px, 30px, 0) scale(1.15); }
  }
  @keyframes csDraw {
    from { stroke-dashoffset: 1; }
    to { stroke-dashoffset: 0; }
  }
  @keyframes csSweep {
    from { background-position: 200% 0; }
    to { background-position: 0 0; }
  }

  /* "backwards" fill lets hover transforms work once the entrance ends */
  .cs-reveal {
    animation: csFadeUp .7s cubic-bezier(.22,1,.36,1) backwards;
    animation-delay: var(--delay, 0ms);
  }
  .cs-hero-bg { animation: csZoom 2.4s cubic-bezier(.22,1,.36,1) backwards; }
  .cs-float { animation: csFloat 6s ease-in-out 1.2s infinite; }
  .cs-glow { animation: csDrift 14s ease-in-out infinite alternate; }
  .cs-ecg { stroke-dasharray: 1; animation: csDraw 2.2s ease-out .6s backwards; }
  .cs-accent-line {
    background: linear-gradient(90deg, #193F5B, #378A88, #A8DCD5, #378A88, #193F5B);
    background-size: 200% 100%;
    animation: csSweep 1.8s ease-out .3s backwards;
  }

  /* Scroll reveal where the browser supports it; visible everywhere else */
  @supports (animation-timeline: view()) {
    .cs-scroll {
      animation: csFadeUp linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 80%;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .cs-page *, .cs-page *::before, .cs-page *::after {
      animation: none !important;
      transition: none !important;
    }
  }
`;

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

  const isFiltered = Boolean(
    filters.search ||
      filters.specialization ||
      filters.location ||
      filters.minFee !== undefined ||
      filters.maxFee !== undefined,
  );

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
    // overflow-x-clip (not overflow-hidden) keeps scroll-driven animation working
    <main className="cs-page min-h-screen overflow-x-clip bg-[#F4F7F8] text-[#193F5B] dark:bg-slate-950 dark:text-white">
      <style>{pageStyles}</style>

      {/* HERO */}
      <section
        aria-labelledby="hero-heading"
    className="relative isolate overflow-hidden bg-[#102C41] px-4 pb-16 pt-6 sm:px-6 sm:pb-20 sm:pt-7 lg:px-8"
      >
        <div
          aria-hidden="true"
          className="cs-hero-bg absolute inset-0 -z-30 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1775947933085-30050ddad6b3?q=80&w=2070&auto=format&fit=crop')",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-gradient-to-r from-[#102C41]/[0.97] via-[#193F5B]/90 to-[#193F5B]/60"
        />
        <div
          aria-hidden="true"
          className="cs-glow absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full bg-[#378A88]/35 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-40 left-1/4 -z-10 h-80 w-80 rounded-full bg-[#A8DCD5]/15 blur-[110px]"
        />

        <div className="mx-auto grid max-w-7xl items-center gap-7 md:grid-cols-[1.5fr_1fr] lg:gap-12">
          {/* LEFT */}
          <div className="flex flex-col items-start">
            <Link
              href="/"
              className="cs-reveal group inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/25 bg-white/10 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-white shadow-lg shadow-black/10 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[#A8DCD5]/70 hover:bg-white/20 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A8DCD5]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#193F5B] transition-colors duration-300 group-hover:bg-[#A8DCD5]">
                <House size={15} aria-hidden="true" />
              </span>
              Back to Home
              <ArrowRight
                size={15}
                aria-hidden="true"
                className="text-[#A8DCD5] transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

            <p
              className="cs-reveal mt-8 inline-flex items-center gap-2 rounded-full border border-[#A8DCD5]/30 bg-[#378A88]/20 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#A8DCD5] backdrop-blur-md"
              style={{ "--delay": "80ms" } as CSSProperties}
            >
              <ShieldCheck size={14} aria-hidden="true" />
              CareSync Medical Network
            </p>

            <h1
              id="hero-heading"
              className="cs-reveal mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
              style={{ "--delay": "160ms" } as CSSProperties}
            >
              Find Your Trusted{" "}
              <span className="bg-gradient-to-r from-[#A8DCD5] via-[#7FCBC2] to-[#4FAFA8] bg-clip-text text-transparent">
                Doctor
              </span>
            </h1>

            <p
              className="cs-reveal mt-5 max-w-xl text-sm leading-7 text-slate-200 sm:text-base sm:leading-8"
              style={{ "--delay": "240ms" } as CSSProperties}
            >
              Connect with verified medical specialists and find the right care
              for a healthier tomorrow.
            </p>

            <ul
              className="cs-reveal mt-7 flex flex-wrap gap-x-7 gap-y-3"
              style={{ "--delay": "320ms" } as CSSProperties}
            >
              {[
                { icon: BadgeCheck, text: "Verified Specialists" },
                { icon: ShieldCheck, text: "Trusted Healthcare" },
              ].map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className="flex items-center gap-2.5 text-sm font-medium text-white"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-[#A8DCD5]">
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          {/* RIGHT */}
          <div
            className="cs-reveal w-full max-w-sm md:justify-self-end"
            style={{ "--delay": "300ms" } as CSSProperties}
          >
            <div className="cs-float rounded-3xl border border-white/20 bg-white/10 p-6 shadow-2xl shadow-black/25 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#2C706E] shadow-lg">
                  <BriefcaseMedical size={23} aria-hidden="true" />
                </span>
                <HeartPulse
                  size={26}
                  aria-hidden="true"
                  className="text-[#A8DCD5]"
                />
              </div>

              <p className="mt-5 text-5xl font-bold tabular-nums tracking-tight text-white">
                {result.success ? totalCount : "—"}
              </p>
              <p className="mt-1 text-sm font-semibold text-white">
                Available Specialists
              </p>
              <p className="mt-1 text-xs text-slate-300">
                {isFiltered
                  ? "Matching your current filters"
                  : "In the CareSync Medical Network"}
              </p>

              <svg
                viewBox="0 0 300 48"
                fill="none"
                aria-hidden="true"
                className="mt-4 h-10 w-full text-[#A8DCD5]"
              >
                <path
                  className="cs-ecg"
                  pathLength={1}
                  d="M0 26h72l10-9 10 9h16l9-22 14 40 11-27 8 9h30l12-11 12 11h96"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH AND FILTERS */}
      <section
        aria-labelledby="filter-heading"
        className="cs-reveal relative z-20 -mt-14 px-4 sm:-mt-16 sm:px-6 lg:px-8"
        style={{ "--delay": "380ms" } as CSSProperties}
      >
        {/* The key resets the fields when the URL changes through a <Link> */}
        <form
          key={JSON.stringify(params)}
          action="/doctors"
          method="GET"
          role="search"
          className="mx-auto max-w-7xl rounded-3xl border border-slate-200/80 bg-white shadow-[0_24px_60px_-28px_rgba(25,63,91,0.35)] dark:border-slate-800 dark:bg-slate-900"
        >
          <div
            aria-hidden="true"
            className="cs-accent-line mx-8 h-[3px] rounded-b-full"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-7">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#378A88]/10 text-[#2C706E] dark:text-[#A8DCD5]">
                <SlidersHorizontal size={19} aria-hidden="true" />
              </span>
              <div>
                <h2 id="filter-heading" className="text-base font-bold">
                  Find Your Specialist
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Search and refine your doctor preferences.
                </p>
              </div>
            </div>

            <Link
              href="/doctors"
              className={`group inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-xs font-semibold text-[#2C706E] transition-colors duration-300 hover:bg-[#A8DCD5]/25 dark:text-[#A8DCD5] dark:hover:bg-slate-800 ${focusRing}`}
            >
              <RotateCcw
                size={14}
                aria-hidden="true"
                className="transition-transform duration-500 group-hover:-rotate-180"
              />
              Reset Filters
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-12">
            <div className="sm:col-span-2 lg:col-span-5">
              <label htmlFor="search" className={labelClass}>
                Doctor / Specialty
              </label>
              <div className="relative">
                <Search size={16} aria-hidden="true" className={inputIconClass} />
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

            <div className="lg:col-span-3">
              <label htmlFor="specialization" className={labelClass}>
                Medical Department
              </label>
              <div className="relative">
                <Stethoscope
                  size={16}
                  aria-hidden="true"
                  className={inputIconClass}
                />
                <Select
                  name="specialization"
                  defaultValue={filters.specialization || "all"}
                >
                  <SelectTrigger
                    id="specialization"
                    className={`${selectTriggerClass} pl-10`}
                  >
                    <SelectValue placeholder="All Departments" />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    side="bottom"
                    sideOffset={6}
                    className={selectContentClass}
                  >
                    <SelectItem value="all" className={selectItemClass}>
                      All Departments
                    </SelectItem>
                    {specialties.map((specialty) => (
                      <SelectItem
                        key={specialty}
                        value={specialty}
                        className={selectItemClass}
                      >
                        {specialty}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="lg:col-span-4">
              <label htmlFor="location" className={labelClass}>
                Clinic / Location
              </label>
              <div className="relative">
                <MapPin size={16} aria-hidden="true" className={inputIconClass} />
                <input
                  id="location"
                  name="location"
                  defaultValue={filters.location}
                  placeholder="Enter clinic or city..."
                  className={inputClass}
                />
              </div>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="minFee" className={labelClass}>
                Minimum Fee (৳)
              </label>
              <div className="relative">
                <Wallet size={16} aria-hidden="true" className={inputIconClass} />
                <input
                  id="minFee"
                  name="minFee"
                  type="number"
                  min="0"
                  defaultValue={params.minFee}
                  placeholder="Min"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="maxFee" className={labelClass}>
                Maximum Fee (৳)
              </label>
              <div className="relative">
                <Wallet size={16} aria-hidden="true" className={inputIconClass} />
                <input
                  id="maxFee"
                  name="maxFee"
                  type="number"
                  min="0"
                  defaultValue={params.maxFee}
                  placeholder="Max"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="sortBy" className={labelClass}>
                Sort By
              </label>
              <Select name="sortBy" defaultValue={filters.sortBy}>
                <SelectTrigger id="sortBy" className={selectTriggerClass}>
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  side="bottom"
                  sideOffset={6}
                  className={selectContentClass}
                >
                  <SelectItem value="createdAt" className={selectItemClass}>
                    Date Joined
                  </SelectItem>
                  <SelectItem value="consultationFee" className={selectItemClass}>
                    Consultation Fee
                  </SelectItem>
                  <SelectItem value="experience" className={selectItemClass}>
                    Experience
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="sortOrder" className={labelClass}>
                Sort Order
              </label>
              <Select name="sortOrder" defaultValue={filters.sortOrder}>
                <SelectTrigger id="sortOrder" className={selectTriggerClass}>
                  <SelectValue placeholder="Sort order" />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  side="bottom"
                  sideOffset={6}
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

            <div className="flex items-end sm:col-span-2 lg:col-span-2">
              <button
                type="submit"
                className={`${primaryButton} ${focusRing} h-11 w-full px-3 text-sm`}
              >
                <Search
                  size={15}
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover/btn:scale-110"
                />
                Search Doctors
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* DIRECTORY */}
      <section
        aria-labelledby="directory-heading"
        className="px-4 pb-16 pt-14 sm:px-6 sm:pt-16 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <header className="cs-scroll mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#2C706E] dark:text-[#A8DCD5]">
                <span
                  aria-hidden="true"
                  className="h-[3px] w-8 rounded-full bg-gradient-to-r from-[#378A88] to-[#A8DCD5]"
                />
                CareSync Medical Network
              </p>
              <h2
                id="directory-heading"
                className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Meet Our Specialists
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-400">
                Explore qualified doctors and find the right specialist for your
                healthcare needs.
              </p>
            </div>

            {result.success && (
              <div className="flex w-fit shrink-0 items-center gap-3 rounded-2xl border border-[#378A88]/20 bg-white py-3 pl-3 pr-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#2C706E] to-[#193F5B] text-white">
                  <Activity size={19} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-base font-bold tabular-nums">
                    {doctors.length}{" "}
                    {doctors.length === 1 ? "Doctor" : "Doctors"}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    of {totalCount} specialists
                  </p>
                </div>
              </div>
            )}
          </header>

          {!result.success ? (
            <div
              role="alert"
              className="cs-reveal rounded-3xl border border-red-200 bg-white px-5 py-16 text-center shadow-sm dark:border-red-900/50 dark:bg-slate-900"
            >
              <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-red-500 ring-8 ring-red-50/50 dark:bg-red-950/40 dark:ring-red-950/20">
                <TriangleAlert size={34} aria-hidden="true" />
              </span>
              <h3 className="mt-7 text-xl font-bold">Unable to Load Doctors</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-500 dark:text-slate-400">
                {result.message || "Please try again later."}
              </p>
              <Link
                href={createPageUrl(filters.page)}
                className={`${primaryButton} ${focusRing} mt-6 h-11 px-6 text-sm`}
              >
                <RotateCcw size={15} aria-hidden="true" />
                Try Again
              </Link>
            </div>
          ) : doctors.length === 0 ? (
            <div className="cs-reveal rounded-3xl border border-dashed border-[#378A88]/35 bg-white px-5 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
              <div className="relative mx-auto h-24 w-24">
                <span className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#A8DCD5]/50 to-[#378A88]/15 text-[#2C706E] dark:text-[#A8DCD5]">
                  <Stethoscope size={40} aria-hidden="true" />
                </span>
                <span className="absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-[#193F5B] text-white dark:border-slate-900">
                  <Search size={15} aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-6 text-xl font-bold">No Specialists Found</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-500 dark:text-slate-400">
                We couldn&apos;t find any doctors matching your search. Try
                adjusting your filters or searching another specialty.
              </p>
              <Link
                href="/doctors"
                className={`${primaryButton} ${focusRing} mt-6 h-11 px-6 text-sm`}
              >
                View All Doctors
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor, index) => (
                <article
                  key={doctor.id}
                  style={{ "--delay": `${index * 80}ms` } as CSSProperties}
                  className="cs-reveal group flex h-full min-w-0 flex-col rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_8px_30px_-18px_rgba(25,63,91,0.3)] transition-all duration-500 ease-out hover:-translate-y-1.5 hover:border-[#378A88]/50 hover:shadow-[0_28px_50px_-24px_rgba(25,63,91,0.4)] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-[#378A88]/60"
                >
                  <div className="relative isolate h-64 overflow-hidden rounded-xl bg-gradient-to-br from-[#F4F7F8] to-[#A8DCD5]/60 dark:from-slate-800 dark:to-[#193F5B]">
                    {doctor.user?.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={doctor.user.image}
                        alt={doctor.user.name || "Doctor profile"}
                        loading="lazy"
                        className="h-full w-full object-cover object-[center_20%] transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-[#378A88] to-[#193F5B] text-4xl font-bold text-white shadow-xl transition-transform duration-700 group-hover:scale-105">
                          {doctor.user?.name
                            ?.replace(/^dr\.?\s+/i, "")
                            .charAt(0)
                            .toUpperCase() || "D"}
                        </div>
                      </div>
                    )}

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#193F5B]/75 to-transparent"
                    />

                    {doctor.isVerified && (
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#193F5B]/90 px-3 py-1.5 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md">
                        <BadgeCheck
                          size={14}
                          aria-hidden="true"
                          className="text-[#A8DCD5]"
                        />
                        Verified
                      </span>
                    )}

                    <span className="absolute bottom-3 left-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-[11px] font-bold text-[#193F5B] shadow-md backdrop-blur-md">
                      <Stethoscope
                        size={13}
                        aria-hidden="true"
                        className="shrink-0 text-[#378A88]"
                      />
                      <span className="truncate">
                        {doctor.specialization || "Specialist"}
                      </span>
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
                    <div className="flex items-center gap-1.5">
                      <h3
                        title={doctor.user?.name}
                        className="min-w-0 truncate text-lg font-bold tracking-tight transition-colors duration-300 group-hover:text-[#2C706E] dark:group-hover:text-[#A8DCD5]"
                      >
                        {doctor.user?.name || "Doctor"}
                      </h3>
                      {doctor.isVerified && (
                        <BadgeCheck
                          size={17}
                          role="img"
                          aria-label="Verified doctor"
                          className="shrink-0 text-[#378A88]"
                        />
                      )}
                    </div>

                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <GraduationCap
                        size={15}
                        aria-hidden="true"
                        className="shrink-0 text-[#378A88]"
                      />
                      <span className="truncate" title={doctor.degree}>
                        {doctor.degree || "Medical Specialist"}
                      </span>
                    </p>

                    <dl className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <DetailRow
                        icon={BriefcaseMedical}
                        label="Hospital / Clinic"
                        value={doctor.clinicName || "Not specified"}
                      />
                      <DetailRow
                        icon={MapPin}
                        label="Location"
                        value={doctor.clinicAddress || "Address not provided"}
                      />
                      <DetailRow
                        icon={Clock3}
                        label="Experience"
                        value={
                          doctor.experience != null
                            ? `${doctor.experience} Years of Experience`
                            : "Not specified"
                        }
                      />
                    </dl>

                    <div className="mt-auto pt-5">
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-[#378A88]/15 bg-gradient-to-r from-[#F4F7F8] to-[#A8DCD5]/25 px-4 py-3 transition-colors duration-300 group-hover:border-[#378A88]/40 dark:border-slate-700 dark:from-slate-800 dark:to-slate-800">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Consultation Fee
                          </p>
                          <p className="text-xl font-bold tabular-nums">
                            {formatFee(doctor.consultationFee)}
                          </p>
                        </div>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#2C706E] shadow-sm transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105 dark:bg-slate-700 dark:text-[#A8DCD5]">
                          <Wallet size={18} aria-hidden="true" />
                        </span>
                      </div>

                      <Link
                        href={`/doctors/${doctor.id}`}
                        className={`${primaryButton} ${focusRing} mt-3 h-11 w-full px-3 text-sm`}
                      >
                        View Doctor Details
                        <ArrowRight
                          size={16}
                          aria-hidden="true"
                          className="transition-transform duration-300 group-hover/btn:translate-x-1.5"
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* PAGINATION */}
          {result.success && result.totalPages > 1 && (
            <nav
              aria-label="Doctor list pages"
              className="cs-scroll mt-12 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
            >
              {result.currentPage > 1 ? (
                <Link
                  href={createPageUrl(result.currentPage - 1)}
                  aria-label="Previous page"
                  className={`${pageButton} ${pageButtonIdle} ${focusRing}`}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                  <span className="hidden sm:inline">Previous</span>
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className={`${pageButton} ${pageButtonDisabled}`}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                  <span className="hidden sm:inline">Previous</span>
                </span>
              )}

              {getPageItems(result.currentPage, result.totalPages).map((item) =>
                typeof item === "string" ? (
                  <span key={item} className="px-1 text-sm text-slate-400">
                    …
                  </span>
                ) : (
                  <Link
                    key={item}
                    href={createPageUrl(item)}
                    aria-label={`Page ${item}`}
                    aria-current={
                      item === result.currentPage ? "page" : undefined
                    }
                    className={`${pageButton} ${
                      item === result.currentPage
                        ? "border-transparent bg-gradient-to-br from-[#193F5B] to-[#2C706E] text-white shadow-lg shadow-[#193F5B]/25"
                        : pageButtonIdle
                    } ${focusRing}`}
                  >
                    {item}
                  </Link>
                ),
              )}

              {result.currentPage < result.totalPages ? (
                <Link
                  href={createPageUrl(result.currentPage + 1)}
                  aria-label="Next page"
                  className={`${pageButton} ${pageButtonIdle} ${focusRing}`}
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight size={16} aria-hidden="true" />
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className={`${pageButton} ${pageButtonDisabled}`}
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight size={16} aria-hidden="true" />
                </span>
              )}
            </nav>
          )}
        </div>
      </section>
    </main>
  );
}
