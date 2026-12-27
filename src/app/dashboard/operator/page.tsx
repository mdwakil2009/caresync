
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
  ClipboardList,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import DashboardEmptyState from "@/components/dashboard/shared/DashboardEmptyState";
import DashboardReveal from "@/components/dashboard/shared/DashboardReveal";
import DashboardStatCard from "@/components/dashboard/shared/DashboardStatCard";
import DashboardWelcome from "@/components/dashboard/shared/DashboardWelcome";
import { getOperatorDashboard } from "@/hooks/dashboard/useOperatorDashboard";

const quickActions = [
  {
    title: "Manage Schedule",
    description: "Manage your availability and consultation slots.",
    href: "/dashboard/operator/slots",
    icon: CalendarDays,
    iconClass: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "My Patients",
    description: "Access patient appointments and visit history.",
    href: "/dashboard/operator/my-patients",
    icon: Users,
    iconClass: "bg-blue-50 text-blue-700",
  },
  {
    title: "My Profile",
    description: "Manage your professional profile and details.",
    href: "/dashboard/operator/profile",
    icon: Settings2,
    iconClass: "bg-violet-50 text-violet-700",
  },
  {
    title: "Earnings & Analytics",
    description: "Track your consultations and practice revenue.",
    href: "/dashboard/operator/earnings",
    icon: DollarSign,
    iconClass: "bg-amber-50 text-amber-700",
  },
];

export default async function OperatorDashboardPage() {
  const {
    stats,
    todaySchedule,
    upcomingPatients,
    recentActivity,
  } = await getOperatorDashboard();

  return (
    <div className="space-y-7 pb-6">
      {/* Welcome */}
      <DashboardWelcome role="operator" />

      {/* Practice Overview */}
      <DashboardReveal>
        <section aria-label="Practice overview">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-brand" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                  Dashboard Overview
                </p>
              </div>

              <h2 className="mt-1.5 text-lg font-bold tracking-tight text-slate-900">
                Practice Overview
              </h2>

              <p className="mt-1 text-[13px] text-slate-500">
                Monitor your consultations and daily practice performance.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
          <section
            aria-labelledby="operator-schedule-heading"
            className="h-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                    <CalendarDays className="size-4" />
                  </span>
                  <h2
                    id="operator-schedule-heading"
                    className="text-sm font-semibold text-slate-900"
                  >
                    Today&apos;s Schedule
                  </h2>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Your consultation slots for today.
                </p>
              </div>

              <Button
                variant="ghost"
                size="sm"
                render={<Link href="/dashboard/operator/schedule" />}
                className="shrink-0 text-xs text-brand hover:bg-emerald-50 hover:text-brand-dark"
              >
                View schedule
                <ArrowUpRight className="ml-1 size-3.5" />
              </Button>
            </div>

            <div className="p-5">
              {todaySchedule.length > 0 ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
                      <Clock3 className="size-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {todaySchedule.length} scheduled slots
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Your availability is configured for today.
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="size-4 shrink-0 text-emerald-700" />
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
                      className="border-slate-200"
                    >
                      <CalendarDays className="mr-2 size-4" />
                      Manage slots
                    </Button>
                  }
                />
              )}
            </div>
          </section>
        </DashboardReveal>

        {/* Upcoming Patients */}
        <DashboardReveal delay={0.1}>
          <section
            aria-labelledby="operator-patients-heading"
            className="h-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                    <Users className="size-4" />
                  </span>
                  <h2
                    id="operator-patients-heading"
                    className="text-sm font-semibold text-slate-900"
                  >
                    Upcoming Patients
                  </h2>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Patients with confirmed consultations.
                </p>
              </div>

              <Link
                href="/dashboard/operator/my-patients"
                className="shrink-0 text-xs font-semibold text-brand transition-colors hover:text-brand-dark"
              >
                View all
                <ArrowUpRight className="ml-1 inline size-3.5" />
              </Link>
            </div>

            <div className="p-5">
              {upcomingPatients.length > 0 ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
                      <Users className="size-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {upcomingPatients.length} appointment records
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Open your patient list to view details.
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="size-4 shrink-0 text-blue-700" />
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
                      className="border-slate-200"
                    >
                      View patients
                    </Button>
                  }
                />
              )}
            </div>
          </section>
        </DashboardReveal>
      </div>

      {/* Activity and Practice Tools */}
      <div className="grid gap-5 xl:grid-cols-[0.85fr_1.5fr]">
        {/* Recent Activity */}
        <DashboardReveal delay={0.1}>
          <section
            aria-labelledby="operator-activity-heading"
            className="h-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white"
          >
            <div className="border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-violet-50 text-violet-700">
                  <Activity className="size-4" />
                </span>
                <h2
                  id="operator-activity-heading"
                  className="text-sm font-semibold text-slate-900"
                >
                  Recent Activity
                </h2>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Recent updates from your practice.
              </p>
            </div>

            <div className="p-5">
              {recentActivity.length > 0 ? (
                <p className="text-sm text-slate-600">
                  {recentActivity.length} recent updates available.
                </p>
              ) : (
                <DashboardEmptyState
                  icon={Activity}
                  title="No activity yet"
                  description="Your appointment and practice updates will appear here."
                />
              )}
            </div>
          </section>
        </DashboardReveal>

        {/* Practice Tools */}
        <DashboardReveal delay={0.15}>
          <section aria-labelledby="operator-actions-heading">
            <div className="mb-4">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-brand" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                  Workspace
                </p>
              </div>
              <h2
                id="operator-actions-heading"
                className="mt-1.5 text-lg font-bold tracking-tight text-slate-900"
              >
                Practice Tools
              </h2>
              <p className="mt-1 text-[13px] text-slate-500">
                Everything you need to manage your practice.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {quickActions.map((action) => {
                const Icon = action.icon;

                return (
                  <Link
                    key={action.title}
                    href={action.href}
                    className="group flex min-h-[104px] items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-[0_8px_24px_rgba(15,23,42,0.05)]"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${action.iconClass}`}
                      >
                        <Icon className="size-[18px]" />
                      </span>

                      <span className="min-w-0">
                        <span className="block text-[13px] font-semibold text-slate-900">
                          {action.title}
                        </span>
                        <span className="mt-1 block text-[11.5px] leading-relaxed text-slate-500">
                          {action.description}
                        </span>
                      </span>
                    </span>

                    <ArrowUpRight className="size-4 shrink-0 text-slate-400 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand" />
                  </Link>
                );
              })}
            </div>
          </section>
        </DashboardReveal>
      </div>

      {/* Patient Feedback */}
      <DashboardReveal delay={0.2}>
        <section className="flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50/50 p-4 sm:items-center">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-600 shadow-sm">
            <Star className="size-[18px]" />
          </span>

          <div className="min-w-0">
            <h3 className="text-[13px] font-semibold text-slate-900">
              Patient Feedback
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Patient ratings and feedback will be displayed here when the
              platform feedback system becomes available.
            </p>
          </div>
        </section>
      </DashboardReveal>
    </div>
  );
}
