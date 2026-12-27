
"use client";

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
    <div className="space-y-6">
      <DashboardWelcome role="admin" />

      {/* Dashboard Statistics */}
      <DashboardReveal>
        <section
          aria-label="Dashboard statistics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {stats.map((stat) => (
            <DashboardStatCard key={stat.title} {...stat} />
          ))}
        </section>
      </DashboardReveal>

      {/* Verification Requests & Recent Appointments */}
      <div className="grid gap-5 lg:grid-cols-2">
        <DashboardReveal delay={0.05}>
          <section
            aria-labelledby="admin-verification-heading"
            className="h-full"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2
                  id="admin-verification-heading"
                  className="text-[15px] font-semibold tracking-tight text-slate-900"
                >
                  Pending Verifications
                </h2>

                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Review doctor applications awaiting approval.
                </p>
              </div>

              <Button
                nativeButton={false}
                variant="ghost"
                size="sm"
                render={
                  <Link href="/dashboard/admin/doctor-verification" />
                }
                className="shrink-0 text-brand hover:text-brand-dark"
              >
                Review
                <ArrowUpRight className="size-4" />
              </Button>
            </div>

            <DashboardEmptyState
              className="h-[calc(100%-4.75rem)]"
              icon={BadgeCheck}
              title="Nothing to verify"
              description="New doctor verification requests will appear here for review and approval."
            />
          </section>
        </DashboardReveal>

        <DashboardReveal delay={0.1}>
          <section
            aria-labelledby="admin-appointments-heading"
            className="h-full"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2
                  id="admin-appointments-heading"
                  className="text-[15px] font-semibold tracking-tight text-slate-900"
                >
                  Recent Appointments
                </h2>

                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Monitor the latest bookings across CareSync.
                </p>
              </div>

              <Button
                nativeButton={false}
                variant="ghost"
                size="sm"
                render={
                  <Link href="/dashboard/admin/appointments" />
                }
                className="shrink-0 text-brand hover:text-brand-dark"
              >
                View all
                <ArrowUpRight className="size-4" />
              </Button>
            </div>

            <DashboardEmptyState
              className="h-[calc(100%-4.75rem)]"
              icon={CalendarDays}
              title="No appointments yet"
              description="Platform-wide appointment records will appear here when bookings are available."
            />
          </section>
        </DashboardReveal>
      </div>

      {/* Recent Administrative Activity */}
      <DashboardReveal delay={0.1}>
        <section aria-labelledby="admin-activity-heading">
          <div className="mb-4">
            <h2
              id="admin-activity-heading"
              className="text-[15px] font-semibold tracking-tight text-slate-900"
            >
              Recent Activity
            </h2>

            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Stay updated with important administrative events.
            </p>
          </div>

          <DashboardEmptyState
            icon={Activity}
            title="No recent activity"
            description="User registrations, doctor verification decisions and transaction events will appear here."
          />
        </section>
      </DashboardReveal>
    </div>
  );
}
