import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import DashboardEmptyState from "@/components/dashboard/shared/DashboardEmptyState";
import DashboardReveal from "@/components/dashboard/shared/DashboardReveal";
import DashboardStatCard from "@/components/dashboard/shared/DashboardStatCard";
import DashboardWelcome from "@/components/dashboard/shared/DashboardWelcome";
import { useAdminDashboard } from "@/hooks/dashboard/useAdminDashboard";

export default function AdminDashboardPage() {
  const { stats } = useAdminDashboard();

  return (
    <div className="space-y-5">
      <DashboardWelcome role="admin" />

      {/* Statistics */}
      <DashboardReveal>
        <section aria-label="Statistics" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <DashboardStatCard key={stat.title} {...stat} />
          ))}
        </section>
      </DashboardReveal>

      {/* Pending verifications + recent appointments */}
      <div className="grid gap-3.5 lg:grid-cols-2">
        <DashboardReveal delay={0.05}>
          <section aria-labelledby="admin-verification-heading" className="h-full">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2
                  id="admin-verification-heading"
                  className="text-[15px] font-semibold leading-snug tracking-tight text-slate-900"
                >
                  Pending Verifications
                </h2>
                <p className="mt-0.5 text-[12.5px] text-slate-500">
                  Doctor applications awaiting review.
                </p>
              </div>

              <Button
                variant="ghost"
                size="sm"
                render={<Link href="/dashboard/admin/doctor-verification" />}
                className="shrink-0 text-brand hover:text-brand-dark"
              >
                Review
                <ArrowUpRight className="size-4" />
              </Button>
            </div>

            <DashboardEmptyState
              className="h-[calc(100%-4.5rem)]"
              icon={BadgeCheck}
              title="Nothing to verify"
              description="New doctor verification requests will appear here for approval or rejection."
            />
          </section>
        </DashboardReveal>

        <DashboardReveal delay={0.05}>
          <section aria-labelledby="admin-appointments-heading" className="h-full">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2
                  id="admin-appointments-heading"
                  className="text-[15px] font-semibold leading-snug tracking-tight text-slate-900"
                >
                  Recent Appointments
                </h2>
                <p className="mt-0.5 text-[12.5px] text-slate-500">
                  Latest bookings across the platform.
                </p>
              </div>

              <Button
                variant="ghost"
                size="sm"
                render={<Link href="/dashboard/admin/appointments" />}
                className="shrink-0 text-brand hover:text-brand-dark"
              >
                View all
                <ArrowUpRight className="size-4" />
              </Button>
            </div>

            <DashboardEmptyState
              className="h-[calc(100%-4.5rem)]"
              icon={CalendarDays}
              title="No appointments yet"
              description="Platform-wide appointment records will be listed here once bookings go live."
            />
          </section>
        </DashboardReveal>
      </div>

      {/* Recent activity */}
      <DashboardReveal delay={0.05}>
        <section aria-labelledby="admin-activity-heading">
          <div className="mb-3">
            <h2
              id="admin-activity-heading"
              className="text-[15px] font-semibold leading-snug tracking-tight text-slate-900"
            >
              Recent Activity
            </h2>
            <p className="mt-0.5 text-[12.5px] text-slate-500">
              Administrative events across CareSync.
            </p>
          </div>

          <DashboardEmptyState
            icon={Activity}
            title="No activity yet"
            description="User registrations, verification decisions and transaction events will stream in here."
          />
        </section>
      </DashboardReveal>
    </div>
  );
}
