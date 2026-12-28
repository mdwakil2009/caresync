
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  CalendarRange,
  Clock3,
  DollarSign,
  Settings2,
  Star,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import DashboardEmptyState from "@/components/dashboard/shared/DashboardEmptyState";
import DashboardReveal from "@/components/dashboard/shared/DashboardReveal";
import DashboardSection from "@/components/dashboard/shared/DashboardSection";
import DashboardStatCard from "@/components/dashboard/shared/DashboardStatCard";
import DashboardWelcome from "@/components/dashboard/shared/DashboardWelcome";
import { getOperatorDashboard } from "@/hooks/dashboard/useOperatorDashboard";

const quickActions = [
  {
    title: "Manage Schedule",
    description: "Manage your availability and consultation slots.",
    href: "/dashboard/operator/slots",
    icon: CalendarDays,
    iconClass: "bg-[#eaf3f3] text-[#2c706e] ring-[#2c706e]/10",
  },
  {
    title: "My Patients",
    description: "Access patient appointments and visit history.",
    href: "/dashboard/operator/my-patients",
    icon: Users,
    iconClass: "bg-sky-50 text-sky-700 ring-sky-600/10",
  },
  {
    title: "My Profile",
    description: "Manage your professional profile and details.",
    href: "/dashboard/operator/profile",
    icon: Settings2,
    iconClass: "bg-violet-50 text-violet-700 ring-violet-600/10",
  },
  {
    title: "Earnings & Analytics",
    description: "Track your consultations and practice revenue.",
    href: "/dashboard/operator/earnings",
    icon: DollarSign,
    iconClass: "bg-amber-50 text-amber-700 ring-amber-600/10",
  },
];

export default async function OperatorDashboardPage() {
  const {
    stats,
    todaySchedule,
    upcomingPatients,
    recentActivity,
  } = await getOperatorDashboard();

  const today = new Intl.DateTimeFormat("en-BD", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(new Date());

  return (
    <div className="space-y-6 pb-6">
      {/* Welcome */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <DashboardWelcome role="operator" />

        <div className="flex w-fit items-center gap-2.5 rounded-2xl border border-[#e2ecec] bg-white/90 px-3.5 py-2.5 text-xs font-medium text-[#4e6773] shadow-[0_8px_20px_-16px_rgba(25,63,91,0.35)]">
          <span className="flex size-7 items-center justify-center rounded-lg bg-[#eaf3f3] text-[#2c706e]">
            <CalendarDays className="size-3.5" />
          </span>
          {today}
        </div>
      </div>

      {/* Practice Overview */}
      <DashboardReveal>
        <section aria-label="Practice overview">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#2c706e] uppercase">
                <span
                  className="h-1 w-5 rounded-full bg-gradient-to-r from-[#193f5b] to-[#378a88]"
                  aria-hidden="true"
                />
                Dashboard Overview
              </p>

              <h2 className="mt-2 text-[1.35rem] leading-tight font-bold tracking-tight text-[#16303f]">
                Practice Overview
              </h2>

              <p className="mt-1 text-[13px] text-[#5c7482]">
                Monitor your consultations and daily practice performance.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <DashboardStatCard key={stat.title} {...stat} />
            ))}
          </div>
        </section>
      </DashboardReveal>

      {/* Schedule and Patients */}
      <div className="grid gap-5 xl:grid-cols-2">
        {/* Today's Schedule */}
        <DashboardReveal delay={0.05}>
          <DashboardSection
            title="Today's Schedule"
            description="Your consultation slots for today."
            icon={CalendarDays}
            iconTone="brand"
            titleId="operator-schedule-heading"
            className="h-full"
            action={
              <Button
                variant="ghost"
                size="sm"
                render={<Link href="/dashboard/operator/schedule" />}
                className="shrink-0 text-xs text-[#2c706e] hover:bg-[#eaf3f3] hover:text-[#193f5b]"
              >
                View schedule
                <ArrowUpRight className="size-3.5" />
              </Button>
            }
          >
            {todaySchedule.length > 0 ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#cfe6e4] bg-gradient-to-r from-[#f6fafa] to-[#eaf3f3] p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#2c706e] shadow-sm ring-1 ring-[#2c706e]/10">
                    <Clock3 className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#16303f]">
                      {todaySchedule.length} scheduled slots
                    </p>
                    <p className="mt-0.5 text-xs text-[#6b838e]">
                      Your availability is configured for today.
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-[#2c706e]" />
              </div>
            ) : (
              <DashboardEmptyState
                icon={CalendarRange}
                title="No slots scheduled"
                description="Your consultation slots will appear here once you configure your availability."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    render={<Link href="/dashboard/operator/slots" />}
                  >
                    <CalendarDays className="mr-2 size-4" />
                    Manage slots
                  </Button>
                }
              />
            )}
          </DashboardSection>
        </DashboardReveal>

        {/* Upcoming Patients */}
        <DashboardReveal delay={0.1}>
          <DashboardSection
            title="Upcoming Patients"
            description="Patients with confirmed consultations."
            icon={Users}
            iconTone="blue"
            titleId="operator-patients-heading"
            className="h-full"
            action={
              <Link
                href="/dashboard/operator/my-patients"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#2c706e] transition-colors hover:text-[#193f5b]"
              >
                View all
                <ArrowUpRight className="size-3.5" />
              </Link>
            }
          >
            {upcomingPatients.length > 0 ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-sky-200/70 bg-gradient-to-r from-sky-50/70 to-[#f6fafa] p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-sky-700 shadow-sm ring-1 ring-sky-600/10">
                    <Users className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#16303f]">
                      {upcomingPatients.length} appointment records
                    </p>
                    <p className="mt-0.5 text-xs text-[#6b838e]">
                      Open your patient list to view details.
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-sky-700" />
              </div>
            ) : (
              <DashboardEmptyState
                icon={Users}
                title="No patients queued"
                description="Confirmed patient consultations will appear here."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    render={
                      <Link href="/dashboard/operator/my-patients" />
                    }
                  >
                    View patients
                  </Button>
                }
              />
            )}
          </DashboardSection>
        </DashboardReveal>
      </div>

      {/* Activity and Practice Tools */}
      <div className="grid gap-5 xl:grid-cols-[0.85fr_1.5fr]">
        {/* Recent Activity */}
        <DashboardReveal delay={0.1}>
          <DashboardSection
            title="Recent Activity"
            description="Recent updates from your practice."
            icon={Activity}
            iconTone="violet"
            titleId="operator-activity-heading"
            className="h-full"
          >
            {recentActivity.length > 0 ? (
              <p className="text-sm text-[#5c7482]">
                {recentActivity.length} recent updates available.
              </p>
            ) : (
              <DashboardEmptyState
                icon={Activity}
                title="No activity yet"
                description="Your appointment and practice updates will appear here."
              />
            )}
          </DashboardSection>
        </DashboardReveal>

        {/* Practice Tools */}
        <DashboardReveal delay={0.15}>
          <section aria-labelledby="operator-actions-heading">
            <div className="mb-4">
              <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#2c706e] uppercase">
                <span
                  className="h-1 w-5 rounded-full bg-gradient-to-r from-[#193f5b] to-[#378a88]"
                  aria-hidden="true"
                />
                Workspace
              </p>
              <h2
                id="operator-actions-heading"
                className="mt-2 text-[1.35rem] leading-tight font-bold tracking-tight text-[#16303f]"
              >
                Practice Tools
              </h2>
              <p className="mt-1 text-[13px] text-[#5c7482]">
                Everything you need to manage your practice.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {quickActions.map((action) => {
                const Icon = action.icon;

                return (
                  <Link
                    key={action.title}
                    href={action.href}
                    className="cs-card cs-card-hover group flex min-h-[104px] items-center justify-between gap-3 p-4"
                  >
                    <span className="flex min-w-0 items-center gap-3.5">
                      <span
                        className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset ${action.iconClass}`}
                      >
                        <Icon className="size-5" />
                      </span>

                      <span className="min-w-0">
                        <span className="block text-[13.5px] font-semibold text-[#16303f]">
                          {action.title}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-[#6b838e]">
                          {action.description}
                        </span>
                      </span>
                    </span>

                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#f3f8f8] text-[#7b929d] transition-colors group-hover:bg-[#eaf3f3] group-hover:text-[#193f5b]">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        </DashboardReveal>
      </div>

      {/* Patient Feedback */}
      <DashboardReveal delay={0.2}>
        <section className="flex items-start gap-3.5 rounded-2xl border border-amber-200/70 bg-gradient-to-r from-amber-50/70 to-white p-4 sm:items-center sm:p-5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-amber-600 shadow-sm ring-1 ring-amber-600/10">
            <Star className="size-5" />
          </span>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[#16303f]">
              Patient Feedback
            </h3>
            <p className="mt-1 text-[13px] leading-relaxed text-[#5c7482]">
              Patient ratings and feedback will be displayed here when the
              platform feedback system becomes available.
            </p>
          </div>
        </section>
      </DashboardReveal>
    </div>
  );
}
