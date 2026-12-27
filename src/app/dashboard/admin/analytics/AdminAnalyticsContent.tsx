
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
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      accent: "bg-emerald-500",
    },
    {
      title: "Total Users",
      value: analytics ? analytics.totalUsers.toLocaleString() : "—",
      description: "Registered platform users",
      icon: Users,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      accent: "bg-blue-500",
    },
    {
      title: "Active Appointments",
      value: analytics
        ? analytics.activeAppointments.toLocaleString()
        : "—",
      description: "Currently active bookings",
      icon: CalendarCheck,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-600",
      accent: "bg-violet-500",
    },
    {
      title: "Pending Verifications",
      value: analytics
        ? analytics.pendingVerifications.toLocaleString()
        : "—",
      description: "Doctors awaiting review",
      icon: ShieldCheck,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      accent: "bg-amber-500",
    },
  ];

  const specialties = analytics?.topSpecialties ?? [];

  const maxDoctors = Math.max(
    ...specialties.map((item) => item.totalDoctors),
    0,
  );

  return (
    <div className="min-h-screen space-y-6 bg-[#F7F9FC] pb-10">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-[#193F5B] px-6 py-7 text-white shadow-sm sm:px-8">
        <div className="absolute -right-12 -top-20 size-64 rounded-full bg-white/[0.04]" />
        <div className="absolute -bottom-28 right-32 size-64 rounded-full bg-[#378A88]/20" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm text-white/65">
              <ChartNoAxesCombined className="size-4" />
              <span>Admin Dashboard</span>
              <span>/</span>
              <span className="text-white">Analytics</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Platform Analytics
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">
              Track platform performance, monitor activity, and get a clear
              overview of your healthcare ecosystem.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchAnalytics(true)}
            disabled={loading || refreshing}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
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
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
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
            className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      )}

      {/* Section Heading */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#193F5B]">
            Key Performance Indicators
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            A snapshot of your platform performance.
          </p>
        </div>

        <span className="hidden rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 sm:inline-flex">
          Overview
        </span>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.025)] transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg"
            >
              <div
                className={`absolute left-0 top-0 h-1 w-full ${stat.accent} opacity-80`}
              />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  {loading ? (
                    <div className="mt-4 h-8 w-28 animate-pulse rounded-md bg-slate-100" />
                  ) : (
                    <p className="mt-3 break-words text-2xl font-bold tracking-tight text-[#193F5B]">
                      {stat.value}
                    </p>
                  )}
                </div>

                <div
                  className={`rounded-xl p-3 transition duration-300 group-hover:scale-105 ${stat.iconBg}`}
                >
                  <Icon className={`size-5 ${stat.iconColor}`} />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-400">
                  {stat.description}
                </p>
                <ArrowUpRight className="size-4 text-slate-300 transition group-hover:text-[#378A88]" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Content */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Top Specialties */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-6 xl:col-span-2">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-[#EAF5F3] p-2 text-[#378A88]">
                  <Stethoscope className="size-5" />
                </div>
                <h2 className="font-bold text-[#193F5B]">
                  Top Specialties
                </h2>
              </div>

              <p className="mt-2 text-sm text-slate-500">
                Doctor distribution across medical departments.
              </p>
            </div>

            <span className="w-fit rounded-full bg-[#F0F7F6] px-3 py-1.5 text-xs font-semibold text-[#378A88]">
              {specialties.length} Departments
            </span>
          </div>

          <div className="mt-8 space-y-6">
            {loading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <div className="h-4 w-36 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-full animate-pulse rounded-full bg-slate-100" />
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
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-xs font-bold text-slate-400">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <p className="truncate text-sm font-semibold text-slate-700">
                          {specialty.specialization}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <span className="text-sm font-bold text-[#193F5B]">
                          {specialty.totalDoctors}
                        </span>
                        <span className="ml-1 text-xs text-slate-400">
                          doctors
                        </span>
                      </div>
                    </div>

                    <div className="ml-11 h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#378A88] to-[#65B5A8] transition-all duration-700"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 text-center">
                <div className="rounded-full bg-white p-4 shadow-sm">
                  <Stethoscope className="size-7 text-slate-300" />
                </div>
                <p className="mt-4 text-sm font-semibold text-slate-600">
                  No specialty data available
                </p>
                <p className="mt-1 max-w-xs text-xs leading-5 text-slate-400">
                  Verified doctor statistics will appear here when department
                  data becomes available.
                </p>
              </div>
            )}
          </div>

          {!loading && specialties.length > 0 && (
            <div className="mt-7 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
              <Activity className="size-3.5" />
              <span>
                Based on available specialty statistics from the backend.
              </span>
            </div>
          )}
        </div>

        {/* Platform Summary */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-[#193F5B]">
                Platform Summary
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Current platform overview.
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Building2 className="size-5" />
            </div>
          </div>

          <div className="mt-7 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-emerald-50 p-2.5">
                  <Wallet className="size-4 text-emerald-600" />
                </div>
                <span className="text-sm text-slate-600">
                  Total Revenue
                </span>
              </div>

              <span className="text-right text-sm font-bold text-[#193F5B]">
                {loading
                  ? "—"
                  : formatCurrency(analytics?.totalRevenue ?? 0)}
              </span>
            </div>

            <div className="h-px bg-slate-100" />

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-2.5">
                  <Users className="size-4 text-blue-600" />
                </div>
                <span className="text-sm text-slate-600">
                  Total Users
                </span>
              </div>

              <span className="text-sm font-bold text-[#193F5B]">
                {loading
                  ? "—"
                  : analytics?.totalUsers.toLocaleString() ?? "—"}
              </span>
            </div>

            <div className="h-px bg-slate-100" />

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-violet-50 p-2.5">
                  <CalendarCheck className="size-4 text-violet-600" />
                </div>
                <span className="text-sm text-slate-600">
                  Active Appointments
                </span>
              </div>

              <span className="text-sm font-bold text-[#193F5B]">
                {loading
                  ? "—"
                  : analytics?.activeAppointments.toLocaleString() ?? "—"}
              </span>
            </div>

            <div className="h-px bg-slate-100" />

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-amber-50 p-2.5">
                  <ShieldCheck className="size-4 text-amber-600" />
                </div>
                <span className="text-sm text-slate-600">
                  Pending Reviews
                </span>
              </div>

              <span className="text-sm font-bold text-[#193F5B]">
                {loading
                  ? "—"
                  : analytics?.pendingVerifications.toLocaleString() ?? "—"}
              </span>
            </div>
          </div>

          <div className="mt-7 rounded-xl border border-[#D9EAE7] bg-[#F4FAF9] p-4">
            <div className="flex items-start gap-2.5">
              <div className="rounded-lg bg-white p-2 text-[#378A88]">
                <TrendingUp className="size-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#193F5B]">
                  Platform activity
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  All figures reflect the actual records returned by the
                  CareSync backend.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="rounded-lg bg-[#EAF5F3] p-2 text-[#378A88]">
            <Activity className="size-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#193F5B]">
              Analytics insights
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              Data is retrieved from the CareSync database.
            </p>
          </div>
        </div>

        {loading && (
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <LoaderCircle className="size-4 animate-spin" />
            Fetching platform analytics...
          </div>
        )}

        {!loading && !error && (
          <span className="inline-flex items-center gap-2 text-xs font-medium text-emerald-600">
            <span className="size-2 rounded-full bg-emerald-500" />
            Data loaded
          </span>
        )}
      </div>
    </div>
  );
}
