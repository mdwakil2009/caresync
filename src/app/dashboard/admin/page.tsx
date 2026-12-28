"use client";

import { useCallback, useEffect, useState } from "react";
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
  Bell,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  GraduationCap,
  MessageSquare,
  ShieldCheck,
  Stethoscope,
  UserPlus,
  Users,
  Wallet,
  X,
} from "lucide-react";

import { useAdminDashboard } from "@/hooks/dashboard/useAdminDashboard";

import DashboardStatCard from "@/components/dashboard/shared/DashboardStatCard";
import DashboardWelcome from "@/components/dashboard/shared/DashboardWelcome";
import { getSupportTickets } from "@/lib/actions/support-admin.action";


/* -----------------------------------------
   Types
----------------------------------------- */

type SupportTicket = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "New" | "In Progress" | "Resolved";
  createdAt: string;
};

/* -----------------------------------------
   Animations
----------------------------------------- */

const container: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.09,
    },
  },
};

const item: Variants = {
  hidden: {
    opacity: 0,
    y: 24,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 110,
      damping: 18,
    },
  },
};

/* -----------------------------------------
   Static Data
----------------------------------------- */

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
    iconStyle: "bg-amber-50 text-amber-700 ring-amber-600/10",
    badgeStyle: "border-amber-200/70 bg-amber-50 text-amber-700",
    line: "from-[#D98A14] to-amber-300",
    rows: [
      {
        title: "Credentials",
        text: "Degree and BMDC number",
        icon: GraduationCap,
      },
      {
        title: "Clinic Details",
        text: "Clinic name and address",
        icon: Building2,
      },
      {
        title: "Decision",
        text: "Approve or reject",
        icon: BadgeCheck,
      },
    ],
  },
  {
    href: "/dashboard/admin/appointments",
    title: "Appointment Management",
    badge: "Platform Activity",
    description: "Monitor appointments across CareSync.",
    cta: "Open Appointment Center",
    icon: CalendarDays,
    iconStyle: "bg-sky-50 text-sky-700 ring-sky-600/10",
    badgeStyle: "border-sky-200/70 bg-sky-50 text-sky-700",
    line: "from-[#193F5B] to-[#378A88]",
    rows: [
      {
        title: "Patient Appointments",
        text: "View booking records",
        icon: Users,
      },
      {
        title: "Booking Status",
        text: "Monitor appointment progress",
        icon: CheckCircle2,
      },
      {
        title: "Doctor Schedules",
        text: "Review platform bookings",
        icon: Stethoscope,
      },
    ],
  },
];

const activityTypes = [
  { label: "User registrations", icon: UserPlus },
  { label: "Verification decisions", icon: BadgeCheck },
  { label: "Transaction events", icon: Wallet },
];

/* -----------------------------------------
   Main Admin Dashboard
----------------------------------------- */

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
          className="relative overflow-hidden rounded-3xl border border-[#E2ECEC] bg-gradient-to-br from-white via-[#F7FBFB] to-[#EAF3F3] shadow-[0_1px_2px_rgba(22,48,63,0.04),0_18px_40px_-28px_rgba(25,63,91,0.4)]"
        >
          {/* Floating Glows */}
          <motion.div
            aria-hidden
            animate={{
              x: [0, 40, 0],
              y: [0, 24, 0],
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-[#378A88]/15 blur-3xl"
          />

          <motion.div
            aria-hidden
            animate={{
              x: [0, -30, 0],
              y: [0, -20, 0],
            }}
            transition={{
              duration: 14,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute -bottom-24 left-1/4 size-72 rounded-full bg-[#193F5B]/10 blur-3xl"
          />

          <div className="relative flex flex-col gap-6 px-5 py-7 sm:px-9 sm:py-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#2C706E]/20 bg-white/80 px-3 py-1.5 shadow-[0_8px_20px_-16px_rgba(25,63,91,0.35)] backdrop-blur">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#2C706E] opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex size-2 rounded-full bg-[#2C706E]" />
                </span>

                <span className="text-[11px] font-bold tracking-[0.14em] text-[#193F5B]">
                  ADMIN CONTROL CENTER
                </span>
              </div>

              <DashboardWelcome role="admin" />
            </div>

            {/* Notification + Manage Doctors */}
            <div className="flex items-center gap-3 self-start lg:self-center">
              <AdminMessageNotification />

              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <Link
                  href="/dashboard/admin/doctor-verification"
                  className="group inline-flex h-11 items-center gap-2 rounded-xl bg-[#193F5B] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#234F6F] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#378A88]/30"
                >
                  Manage Doctors

                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </motion.div>
            </div>
          </div>

          {/* Highlights */}
          <div className="relative grid grid-cols-3 divide-x divide-[#E2ECEC] border-t border-[#EEF4F4] bg-white/60 backdrop-blur">
            {highlights.map(({ label, icon: Icon }) => (
              <div
                key={label}
                className="flex flex-col items-center justify-center gap-1.5 px-2 py-3.5 text-center sm:flex-row sm:gap-2"
              >
                <Icon className="size-4 text-[#2C706E]" />

                <span className="text-[11px] font-medium text-[#4E6773] sm:text-xs">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Statistics */}
        <motion.section
          variants={item}
          aria-label="Dashboard statistics"
        >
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
                whileHover={{ y: -4 }}
                className="rounded-2xl [&>*]:h-full"
              >
                <DashboardStatCard {...stat} />
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        {/* Administrative Workspace */}
        <motion.section
          variants={item}
          aria-label="Administrative workspace"
        >
          <SectionHeading
            title="Administrative Workspace"
            text="Access and manage important platform operations."
          />

          <motion.div
            variants={container}
            className="grid gap-5 xl:grid-cols-2"
          >
            {panels.map((panel) => (
              <WorkspacePanel
                key={panel.href}
                {...panel}
              />
            ))}
          </motion.div>
        </motion.section>

        {/* Recent Activity */}
        <motion.section
          variants={item}
          aria-labelledby="admin-activity-heading"
          className="overflow-hidden rounded-2xl border border-[#E2ECEC] bg-white shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)]"
        >
          <div className="flex items-center gap-3.5 border-b border-[#EEF4F4] px-5 py-5 sm:px-6">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-700 ring-1 ring-violet-600/10 ring-inset">
              <Activity className="size-5" />
            </div>

            <div>
              <h2
                id="admin-activity-heading"
                className="text-[15px] font-semibold tracking-tight text-[#16303F]"
              >
                Recent Administrative Activity
              </h2>

              <p className="mt-0.5 text-xs text-[#6B838E]">
                Important events and updates across your platform.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center px-5 py-10 text-center">
            <div className="relative mb-5 flex size-16 items-center justify-center">
              <motion.span
                aria-hidden
                animate={{
                  scale: [1, 1.5],
                  opacity: [0.45, 0],
                }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                className="absolute inset-0 rounded-2xl bg-violet-100"
              />

              <div className="relative flex size-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 ring-1 ring-violet-600/10 ring-inset">
                <Activity className="size-7" />
              </div>
            </div>

            <h3 className="text-[15px] font-semibold tracking-tight text-[#16303F]">
              No recent activity
            </h3>

            <p className="mt-1.5 text-[13px] text-[#647C87]">
              New events will appear here.
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {activityTypes.map(({ label, icon: Icon }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E2ECEC] bg-[#F6FAFA] px-3 py-1.5 text-xs font-medium text-[#4E6773]"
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

/* -----------------------------------------
   Notification Component
----------------------------------------- */

function AdminMessageNotification() {
  const [isOpen, setIsOpen] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const fetchNewMessages = useCallback(async () => {
    try {
      setIsLoading(true);

      const response = await getSupportTickets({
        page: 1,
        limit: 5,
        status: "New",
      });

      if (response.success) {
        setTickets(response.tickets);
        setUnreadCount(response.pagination.total);
      }
    } catch (error) {
      console.error("Failed to load new messages:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchNewMessages();

    const interval = setInterval(() => {
      void fetchNewMessages();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchNewMessages]);

  return (
    <div className="relative">
      {/* Bell Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen((previous) => !previous);
          void fetchNewMessages();
        }}
        aria-label={`Notifications: ${unreadCount} new messages`}
        aria-expanded={isOpen}
        className="relative flex size-11 items-center justify-center rounded-xl border border-[#DCE5EF] bg-white text-[#193F5B] transition hover:border-[#378A88] hover:bg-[#F3F8F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88]"
      >
        <Bell className="size-5" />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 py-0.5 text-[10px] font-bold leading-none text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <div className="absolute right-0 top-14 z-50 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#DCE5EF] bg-white shadow-xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#EEF2F5] px-4 py-4">
              <div>
                <h3 className="text-sm font-bold text-[#193F5B]">
                  New Messages
                </h3>

                <p className="mt-0.5 text-xs text-[#71838D]">
                  {unreadCount} message{unreadCount !== 1 ? "s" : ""} waiting
                  for review
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-[#71838D] transition hover:bg-[#F1F5F7]"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Message List */}
            <div className="max-h-[360px] overflow-y-auto">
              {isLoading && tickets.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-[#71838D]">
                  Loading messages...
                </div>
              ) : tickets.length === 0 ? (
                <div className="flex flex-col items-center px-5 py-9 text-center">
                  <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-[#F0F6F6] text-[#378A88]">
                    <MessageSquare className="size-5" />
                  </div>

                  <p className="text-sm font-semibold text-[#193F5B]">
                    All caught up!
                  </p>

                  <p className="mt-1 text-xs text-[#71838D]">
                    No new messages right now.
                  </p>
                </div>
              ) : (
                tickets.map((ticket) => (
                  <Link
                    key={ticket._id}
                    href="/dashboard/admin/messages"
                    onClick={() => setIsOpen(false)}
                    className="block border-b border-[#F0F3F5] px-4 py-3.5 transition hover:bg-[#F6FAFA] focus-visible:bg-[#F6FAFA] focus-visible:outline-none"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF3F3] text-[#378A88]">
                        <MessageSquare className="size-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-[13px] font-semibold text-[#193F5B]">
                            {ticket.name}
                          </p>

                          <span className="size-2 shrink-0 rounded-full bg-[#378A88]" />
                        </div>

                        <p className="mt-1 truncate text-xs font-medium text-[#425D6B]">
                          {ticket.subject}
                        </p>

                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#71838D]">
                          {ticket.message}
                        </p>

                        <p className="mt-2 text-[10px] text-[#91A0A8]">
                          {new Date(ticket.createdAt).toLocaleString("en-BD")}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>

            {/* Footer */}
            <Link
              href="/dashboard/admin/messages"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 border-t border-[#EEF2F5] px-4 py-3.5 text-xs font-bold text-[#378A88] transition hover:bg-[#F6FAFA]"
            >
              View All Messages
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

/* -----------------------------------------
   Section Heading
----------------------------------------- */

function SectionHeading({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="h-9 w-1 rounded-full bg-gradient-to-b from-[#193F5B] to-[#378A88]" />

      <div>
        <h2 className="text-[15px] font-semibold tracking-tight text-[#16303F]">
          {title}
        </h2>

        <p className="mt-0.5 text-xs text-[#6B838E]">
          {text}
        </p>
      </div>
    </div>
  );
}

/* -----------------------------------------
   Workspace Panel
----------------------------------------- */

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
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);

  const spotlight = useMotionTemplate`
    radial-gradient(
      320px circle at ${mouseX}px ${mouseY}px,
      rgba(55, 138, 136, 0.12),
      transparent 70%
    )
  `;

  return (
    <motion.div
      variants={item}
      whileHover={{ y: -4 }}
      className="h-full"
    >
      <Link
        href={href}
        onMouseMove={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();

          mouseX.set(event.clientX - bounds.left);
          mouseY.set(event.clientY - bounds.top);
        }}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#E2ECEC] bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-[border-color,box-shadow] duration-300 hover:border-[#B9D8D6] hover:shadow-[0_2px_4px_rgba(22,48,63,0.04),0_24px_44px_-24px_rgba(25,63,91,0.38)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] focus-visible:ring-offset-2 sm:p-7"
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
              <h3 className="text-base font-semibold tracking-tight text-[#16303F]">
                {title}
              </h3>

              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${badgeStyle}`}
              >
                {badge}
              </span>
            </div>

            <p className="mt-1 text-[13px] text-[#6B838E]">
              {description}
            </p>
          </div>
        </div>

        <ul className="relative mt-6 flex-1 space-y-3">
          {rows.map(({ title, text, icon: RowIcon }, index) => (
            <li
              key={title}
              style={{
                transitionDelay: `${index * 60}ms`,
              }}
              className="flex items-center gap-3 rounded-xl border border-[#EEF4F4] bg-[#F6FAFA]/80 p-3 transition-all duration-300 group-hover:translate-x-1 group-hover:border-[#D6E8E6] group-hover:bg-[#F7FBFB]"
            >
              <div
                className={`flex size-9 shrink-0 items-center justify-center rounded-xl ring-1 ${iconStyle}`}
              >
                <RowIcon className="size-4" />
              </div>

              <div>
                <p className="text-[13px] font-semibold text-[#16303F]">
                  {title}
                </p>

                <p className="mt-0.5 text-xs text-[#6B838E]">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div className="relative mt-6 flex items-center justify-between gap-3 border-t border-[#EEF4F4] pt-5">
          <p className="text-sm font-semibold text-[#16303F] transition-colors group-hover:text-[#2C706E]">
            {cta}
          </p>

          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#EAF3F3] text-[#2C706E] transition-all duration-300 group-hover:translate-x-1 group-hover:bg-[#193F5B] group-hover:text-white">
            <ArrowRight className="size-5" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
