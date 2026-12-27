"use client";

import Link from "next/link";
import {
  motion,
  MotionConfig,
  useMotionTemplate,
  useMotionValue,
  type Variants,
} from "framer-motion";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  GraduationCap,
  ShieldCheck,
  Stethoscope,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";

import { useAdminDashboard } from "@/hooks/dashboard/useAdminDashboard";

import DashboardStatCard from "@/components/dashboard/shared/DashboardStatCard";
import DashboardWelcome from "@/components/dashboard/shared/DashboardWelcome";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 110, damping: 18 },
  },
};

const highlights = [
  { label: "Platform Management", icon: ShieldCheck },
  { label: "Platform Overview", icon: Activity },
  { label: "Admin Control", icon: ClipboardCheck },
];

const panels = [
  {
    href: "/dashboard/admin/doctor-verification",
    title: "Doctor Verification",
    badge: "Admin Review",
    description: "Review and verify doctor applications.",
    cta: "Open Verification Center",
    icon: FileSearch,
    iconStyle: "bg-amber-50 text-amber-600 ring-amber-100",
    badgeStyle: "border-amber-200 bg-amber-50 text-amber-700",
    line: "from-amber-400 to-orange-400",
    rows: [
      { title: "Credentials", text: "Degree and BMDC number", icon: GraduationCap },
      { title: "Clinic Details", text: "Clinic name and address", icon: Building2 },
      { title: "Decision", text: "Approve or reject", icon: BadgeCheck },
    ],
  },
  {
    href: "/dashboard/admin/appointments",
    title: "Appointment Management",
    badge: "Platform Activity",
    description: "Monitor appointments across CareSync.",
    cta: "Open Appointment Center",
    icon: CalendarDays,
    iconStyle: "bg-sky-50 text-sky-600 ring-sky-100",
    badgeStyle: "border-sky-200 bg-sky-50 text-sky-700",
    line: "from-sky-400 to-indigo-400",
    rows: [
      { title: "Patient Appointments", text: "View booking records", icon: Users },
      { title: "Booking Status", text: "Monitor appointment progress", icon: CheckCircle2 },
      { title: "Doctor Schedules", text: "Review platform bookings", icon: Stethoscope },
    ],
  },
];

const activityTypes = [
  { label: "User registrations", icon: UserPlus },
  { label: "Verification decisions", icon: BadgeCheck },
  { label: "Transaction events", icon: Wallet },
];

export default function AdminDashboardPage() {
  const { stats } = useAdminDashboard();

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-8 pb-8"
      >
        {/* Hero */}
        <motion.div
          variants={item}
          className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
        >
          {/* Floating glows */}
          <motion.div
            aria-hidden
            animate={{ x: [0, 40, 0], y: [0, 24, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-brand/15 blur-3xl"
          />
          <motion.div
            aria-hidden
            animate={{ x: [0, -30, 0], y: [0, -20, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -bottom-24 left-1/4 size-72 rounded-full bg-sky-200/40 blur-3xl"
          />

          <div className="relative flex flex-col gap-6 px-6 py-8 sm:px-9 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-white/70 px-3 py-1.5 backdrop-blur">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex size-2 rounded-full bg-brand" />
                </span>
                <span className="text-[11px] font-semibold tracking-widest text-brand">
                  ADMIN CONTROL CENTER
                </span>
              </div>

              <DashboardWelcome role="admin" />
            </div>

            <motion.div
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="self-start lg:self-center"
            >
              <Link
                href="/dashboard/admin/doctor-verification"
                className="group inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-medium text-white shadow-lg shadow-brand/25 transition-colors hover:bg-brand/90"
              >
                Manage Doctors
                <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </motion.div>
          </div>

          <div className="relative grid grid-cols-3 divide-x divide-slate-200/70 border-t border-slate-100 bg-white/60 backdrop-blur">
            {highlights.map(({ label, icon: Icon }) => (
              <div
                key={label}
                className="flex flex-col items-center justify-center gap-1.5 px-2 py-3.5 text-center sm:flex-row sm:gap-2"
              >
                <Icon className="size-4 text-brand" />
                <span className="text-[10px] font-medium text-slate-600 sm:text-xs">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Statistics */}
        <motion.section variants={item} aria-label="Dashboard statistics">
          <SectionHeading
            title="Platform Overview"
            text="Monitor your platform performance at a glance."
          />

          <motion.div
            variants={container}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {stats.map((stat) => (
              <motion.div
                key={stat.title}
                variants={item}
                whileHover={{ y: -6 }}
                className="rounded-2xl transition-shadow hover:shadow-xl hover:shadow-brand/10 [&>*]:h-full"
              >
                <DashboardStatCard {...stat} />
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        {/* Workspace */}
        <motion.section variants={item} aria-label="Administrative workspace">
          <SectionHeading
            title="Administrative Workspace"
            text="Access and manage important platform operations."
          />

          <motion.div variants={container} className="grid gap-5 xl:grid-cols-2">
            {panels.map((panel) => (
              <WorkspacePanel key={panel.href} {...panel} />
            ))}
          </motion.div>
        </motion.section>

        {/* Recent activity */}
        <motion.section
          variants={item}
          aria-labelledby="admin-activity-heading"
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <Activity className="size-5" />
            </div>
            <div>
              <h2
                id="admin-activity-heading"
                className="text-sm font-semibold text-slate-900"
              >
                Recent Administrative Activity
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Important events and updates across your platform.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center px-5 py-10 text-center">
            <div className="relative mb-5 flex size-16 items-center justify-center">
              <motion.span
                aria-hidden
                animate={{ scale: [1, 1.6], opacity: [0.5, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
                className="absolute inset-0 rounded-2xl bg-purple-100"
              />
              <div className="relative flex size-16 items-center justify-center rounded-2xl bg-purple-50 text-purple-500 ring-1 ring-purple-100">
                <Activity className="size-7" />
              </div>
            </div>

            <h3 className="text-sm font-semibold text-slate-800">
              No recent activity
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              New events will appear here.
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {activityTypes.map(({ label, icon: Icon }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-600"
                >
                  <Icon className="size-3.5" />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </motion.section>
      </motion.div>
    </MotionConfig>
  );
}

function SectionHeading({ title, text }: { title: string; text: string }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="h-9 w-1 rounded-full bg-brand" />
      <div>
        <h2 className="text-base font-semibold tracking-tight text-slate-900">
          {title}
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">{text}</p>
      </div>
    </div>
  );
}

function WorkspacePanel({
  href,
  title,
  badge,
  description,
  cta,
  icon: Icon,
  iconStyle,
  badgeStyle,
  line,
  rows,
}: (typeof panels)[number]) {
  // Mouse-follow spotlight
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);
  const spotlight = useMotionTemplate`radial-gradient(320px circle at ${mouseX}px ${mouseY}px, rgba(148, 163, 184, 0.14), transparent 70%)`;

  return (
    <motion.div variants={item} whileHover={{ y: -6 }} className="h-full">
      <Link
        href={href}
        onMouseMove={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          mouseX.set(event.clientX - bounds.left);
          mouseY.set(event.clientY - bounds.top);
        }}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 transition-shadow duration-300 hover:shadow-2xl hover:shadow-slate-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:p-7"
      >
        <span
          className={`absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r transition-transform duration-500 group-hover:scale-x-100 ${line}`}
        />
        <motion.span
          aria-hidden
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        <div className="relative flex items-start gap-3">
          <div
            className={`flex size-12 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 ${iconStyle}`}
          >
            <Icon className="size-6" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-slate-900">{title}</h3>
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${badgeStyle}`}
              >
                {badge}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">{description}</p>
          </div>
        </div>

        <ul className="relative mt-6 flex-1 space-y-3">
          {rows.map(({ title, text, icon: RowIcon }, index) => (
            <li
              key={title}
              style={{ transitionDelay: `${index * 60}ms` }}
              className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3 transition-transform duration-300 group-hover:translate-x-1.5"
            >
              <div
                className={`flex size-9 shrink-0 items-center justify-center rounded-lg ring-1 ${iconStyle}`}
              >
                <RowIcon className="size-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800">{title}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{text}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="relative mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <p className="text-sm font-semibold text-slate-800 transition-colors group-hover:text-brand">
            {cta}
          </p>
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand transition-all duration-300 group-hover:translate-x-1 group-hover:bg-brand group-hover:text-white">
            <ArrowRight className="size-5" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
