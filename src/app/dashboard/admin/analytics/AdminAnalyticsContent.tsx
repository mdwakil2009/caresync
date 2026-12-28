"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  CalendarCheck,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Users,
  Wallet,
  Stethoscope,
  LoaderCircle,
  ChartNoAxesCombined,
  Building2,
} from "lucide-react";

import {
  getAdminAnalytics,
  type AdminAnalyticsData,
} from "@/lib/actions/dashboard/admin.action";

import DashboardEmptyState from "@/components/dashboard/shared/DashboardEmptyState";
import DashboardSection from "@/components/dashboard/shared/DashboardSection";
import DashboardStatusBadge from "@/components/dashboard/shared/DashboardStatusBadge";
import { Skeleton } from "@/components/ui/skeleton";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

export default function AdminAnalyticsContent() {
  const [analytics, setAnalytics] = useState<AdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const result = await getAdminAnalytics();
      setAnalytics(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load analytics data.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchAnalytics();
  }, [fetchAnalytics]);

  const stats = [
    {
      title: "Total Revenue",
      value: analytics ? formatCurrency(analytics.totalRevenue) : "—",
      description: "Platform-wide revenue",
      icon: Wallet,
      tile: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
      accent: "from-emerald-500 to-emerald-300",
    },
    {
      title: "Total Users",
      value: analytics ? analytics.totalUsers.toLocaleString() : "—",
      description: "Registered platform users",
      icon: Users,
      tile: "bg-sky-50 text-sky-700 ring-sky-600/10",
      accent: "from-[#193F5B] to-[#378A88]",
    },
    {
      title: "Active Appointments",
      value: analytics
        ? analytics.activeAppointments.toLocaleString()
        : "—",
      description: "Currently active bookings",
      icon: CalendarCheck,
      tile: "bg-violet-50 text-violet-700 ring-violet-600/10",
      accent: "from-violet-500 to-violet-300",
    },
    {
      title: "Pending Verifications",
      value: analytics
        ? analytics.pendingVerifications.toLocaleString()
        : "—",
      description: "Doctors awaiting review",
      icon: ShieldCheck,
      tile: "bg-amber-50 text-amber-700 ring-amber-600/10",
      accent: "from-amber-500 to-amber-300",
    },
  ];

  const specialties = analytics?.topSpecialties ?? [];

  const maxDoctors = Math.max(
    ...specialties.map((item) => item.totalDoctors),
    0,
  );

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="cs-hero-mesh relative overflow-hidden rounded-3xl px-5 py-6 text-white shadow-[0_20px_44px_-28px_rgba(25,63,91,0.65)] sm:px-8 sm:py-7">
        <div className="absolute -right-12 -top-20 size-64 rounded-full bg-white/[0.04]" />
        <div className="absolute -bottom-28 right-32 size-64 rounded-full bg-[#7FB6B4]/20" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-medium text-white/65">
              <ChartNoAxesCombined className="size-4" />
              <span>Admin Dashboard</span>
              <span>/</span>
              <span className="font-semibold text-white">Analytics</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Platform Analytics
            </h1>

            <p className="mt-2 max-w-xl text-[13px] leading-6 text-white/70 sm:text-sm">
              Track platform performance, monitor activity, and get a clear
              overview of your healthcare ecosystem.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchAnalytics(true)}
            disabled={loading || refreshing}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur transition hover:border-white/30 hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`mr-2 size-4 ${
                refreshing ? "animate-spin" : ""
              }`}
            />
            Refresh Data
          </button>
        </div>

        <div className="relative mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-4 text-xs text-white/65">
          <span className="inline-flex items-center gap-2">
            <span className="size-2 rounded-full bg-emerald-400" />
            Live platform data
          </span>
          <span className="inline-flex items-center gap-2">
            <Activity className="size-3.5" />
            Platform overview
          </span>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex flex-col gap-3 rounded-2xl border border-red-200/70 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-600" />
            <div>
              <p className="text-sm font-semibold text-red-700">
                Unable to load analytics
              </p>
              <p className="mt-1 text-sm text-red-600">{error}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void fetchAnalytics(true)}
            className="shrink-0 rounded-xl border border-red-200/70 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      )}

      {/* Section Heading */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight text-[#16303F]">
            Key Performance Indicators
          </h2>
          <p className="mt-1 text-[13px] text-[#6B838E]">
            A snapshot of your platform performance.
          </p>
        </div>

        <DashboardStatusBadge tone="brand" className="hidden sm:inline-flex">
          Overview
        </DashboardStatusBadge>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group relative overflow-hidden rounded-2xl border border-[#E2ECEC] bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#B9D8D6] hover:shadow-[0_2px_4px_rgba(22,48,63,0.04),0_24px_44px_-24px_rgba(25,63,91,0.38)]"
            >
              <div
                className={`absolute left-0 top-0 h-1 w-full bg-gradient-to-r ${stat.accent} opacity-80`}
              />

              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-medium text-[#5C7482]">
                    {stat.title}
                  </p>

                  {loading ? (
                    <Skeleton className="mt-4 h-8 w-28 rounded-lg" />
                  ) : (
                    <p className="mt-3 break-words text-2xl font-bold tracking-tight text-[#16303F] tabular-nums">
                      {stat.value}
                    </p>
                  )}
                </div>

                <div
                  className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset transition duration-300 group-hover:scale-105 ${stat.tile}`}
                >
                  <Icon className="size-5" />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EEF4F4] pt-3">
                <p className="text-xs text-[#6B838E]">
                  {stat.description}
                </p>
                <ArrowUpRight className="size-4 shrink-0 text-[#8AA0AA] transition group-hover:text-[#378A88]" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Content */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Top Specialties */}
        <DashboardSection
          icon={Stethoscope}
          iconTone="brand"
          title="Top Specialties"
          description="Doctor distribution across medical departments."
          action={
            <DashboardStatusBadge tone="brand">
              {specialties.length} Departments
            </DashboardStatusBadge>
          }
          className="xl:col-span-2"
        >
          <div className="space-y-6">
            {loading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <Skeleton className="h-4 w-36 rounded-lg" />
                  <Skeleton className="h-2.5 w-full rounded-full" />
                </div>
              ))
            ) : specialties.length > 0 ? (
              specialties.map((specialty, index) => {
                const percentage =
                  maxDoctors > 0
                    ? (specialty.totalDoctors / maxDoctors) * 100
                    : 0;

                return (
                  <div key={specialty.specialization}>
                    <div className="mb-2.5 flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-[#E2ECEC] bg-[#F6FAFA] text-xs font-bold text-[#2C706E] tabular-nums">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <p className="truncate text-[13px] font-semibold text-[#16303F]">
                          {specialty.specialization}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <span className="text-sm font-bold text-[#16303F] tabular-nums">
                          {specialty.totalDoctors}
                        </span>
                        <span className="ml-1 text-xs text-[#8AA0AA]">
                          doctors
                        </span>
                      </div>
                    </div>

                    <div className="ml-11 h-2.5 overflow-hidden rounded-full bg-[#EEF4F4]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#193F5B] via-[#2C706E] to-[#7FB6B4] transition-all duration-700"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <DashboardEmptyState
                icon={Stethoscope}
                title="No specialty data available"
                description="Verified doctor statistics will appear here when department data becomes available."
                className="py-12"
              />
            )}
          </div>

          {!loading && specialties.length > 0 && (
            <div className="mt-7 flex items-center gap-2 border-t border-[#EEF4F4] pt-4 text-xs text-[#8AA0AA]">
              <Activity className="size-3.5 shrink-0" />
              <span>
                Based on available specialty statistics from the backend.
              </span>
            </div>
          )}
        </DashboardSection>

        {/* Platform Summary */}
        <DashboardSection
          icon={Building2}
          iconTone="brand"
          title="Platform Summary"
          description="Current platform overview."
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10 ring-inset">
                  <Wallet className="size-4" />
                </div>
                <span className="text-[13px] text-[#4E6773]">
                  Total Revenue
                </span>
              </div>

              <span className="text-right text-sm font-bold text-[#16303F] tabular-nums">
                {loading
                  ? "—"
                  : formatCurrency(analytics?.totalRevenue ?? 0)}
              </span>
            </div>

            <div className="h-px bg-[#EEF4F4]" />

            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-600/10 ring-inset">
                  <Users className="size-4" />
                </div>
                <span className="text-[13px] text-[#4E6773]">
                  Total Users
                </span>
              </div>

              <span className="text-sm font-bold text-[#16303F] tabular-nums">
                {loading
                  ? "—"
                  : analytics?.totalUsers.toLocaleString() ?? "—"}
              </span>
            </div>

            <div className="h-px bg-[#EEF4F4]" />

            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700 ring-1 ring-violet-600/10 ring-inset">
                  <CalendarCheck className="size-4" />
                </div>
                <span className="text-[13px] text-[#4E6773]">
                  Active Appointments
                </span>
              </div>

              <span className="text-sm font-bold text-[#16303F] tabular-nums">
                {loading
                  ? "—"
                  : analytics?.activeAppointments.toLocaleString() ?? "—"}
              </span>
            </div>

            <div className="h-px bg-[#EEF4F4]" />

            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-600/10 ring-inset">
                  <ShieldCheck className="size-4" />
                </div>
                <span className="text-[13px] text-[#4E6773]">
                  Pending Reviews
                </span>
              </div>

              <span className="text-sm font-bold text-[#16303F] tabular-nums">
                {loading
                  ? "—"
                  : analytics?.pendingVerifications.toLocaleString() ?? "—"}
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-[#D6E8E6] bg-gradient-to-r from-[#F6FAFA] to-[#EAF3F3] p-4">
            <div className="flex items-start gap-2.5">
              <div className="rounded-lg bg-white p-2 text-[#2C706E] shadow-sm ring-1 ring-[#2C706E]/10">
                <TrendingUp className="size-4" />
              </div>
              <div>
                <p className="text-[13px] font-semibold text-[#16303F]">
                  Platform activity
                </p>
                <p className="mt-1 text-xs leading-5 text-[#5C7482]">
                  All figures reflect the actual records returned by the
                  CareSync backend.
                </p>
              </div>
            </div>
          </div>
        </DashboardSection>
      </div>

      {/* Footer */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E2ECEC] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#EAF3F3] p-2 text-[#2C706E] ring-1 ring-[#2C706E]/10">
            <Activity className="size-4" />
          </div>
          <div>
            <p className="text-[13px] font-semibold text-[#16303F]">
              Analytics insights
            </p>
            <p className="mt-0.5 text-xs text-[#8AA0AA]">
              Data is retrieved from the CareSync database.
            </p>
          </div>
        </div>

        {loading && (
          <div className="flex items-center gap-2 text-xs font-medium text-[#6B838E]">
            <LoaderCircle className="size-4 animate-spin text-[#2C706E]" />
            Fetching platform analytics...
          </div>
        )}

        {!loading && !error && (
          <span className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700">
            <span className="size-2 rounded-full bg-emerald-500" />
            Data loaded
          </span>
        )}
      </div>
    </div>
  );
}
