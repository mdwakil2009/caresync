"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import type { ElementType } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  RefreshCw,
  Search,
  Stethoscope,
  UserRound,
  Users,
  X,
} from "lucide-react";

import {
  getAdminAppointments,
  type AdminAppointmentRecord,
  type AppointmentStatus,
} from "@/lib/actions/dashboard/appointment-management.action";

import DashboardStatusBadge from "@/components/dashboard/shared/DashboardStatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

const statusConfig: Record<
  AppointmentStatus,
  { label: string; tone: "warning" | "info" | "success" | "danger" }
> = {
  Pending: {
    label: "Pending",
    tone: "warning",
  },
  Confirmed: {
    label: "Confirmed",
    tone: "info",
  },
  Completed: {
    label: "Completed",
    tone: "success",
  },
  Cancelled: {
    label: "Cancelled",
    tone: "danger",
  },
};

const formatDate = (date?: string | null) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsedDate);
};

const formatDay = (date?: string | null) => {
  const parsed = date ? new Date(date) : null;

  if (!parsed || Number.isNaN(parsed.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
};

const getInitials = (name?: string | null) =>
  name
    ?.replace(/^dr\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "?";

function Person({
  name,
  detail,
  color,
}: {
  name?: string | null;
  detail: string;
  color: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-2 ring-white ${color}`}
      >
        {getInitials(name)}
      </span>
      <div className="min-w-0">
        <p className="truncate text-[13px] font-semibold text-[#16303F]">
          {name || "Not available"}
        </p>
        <p className="max-w-44 truncate text-xs text-[#8AA0AA]">{detail}</p>
      </div>
    </div>
  );
}

const getErrorMessage = (error: unknown) =>
  error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";

function AppointmentStatusBadge({
  status,
}: {
  status: AppointmentStatus;
}) {
  const config = statusConfig[status] || statusConfig.Pending;

  return (
    <DashboardStatusBadge tone={config.tone} dot>
      {config.label}
    </DashboardStatusBadge>
  );
}

function StatCard({
  label,
  value,
  share,
  icon: Icon,
  color,
  bar,
  active,
  loading,
  onClick,
}: {
  label: string;
  value: number;
  share: number;
  icon: ElementType;
  color: string;
  bar: string;
  active: boolean;
  loading: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`h-full w-full cursor-pointer rounded-2xl border bg-white p-4 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#16303F]/5 focus-visible:ring-2 focus-visible:ring-[#2C706E] focus-visible:outline-none ${
        active
          ? "border-[#2C706E] ring-4 ring-[#2C706E]/10"
          : "border-[#E2ECEC]"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${color}`}
        >
          <Icon className="size-4" />
        </span>
        {loading ? (
          <Skeleton className="h-7 w-10 rounded-lg" />
        ) : (
          <span className="text-2xl font-bold text-[#16303F] tabular-nums">
            {value}
          </span>
        )}
      </div>
      <p className="mt-3 text-xs font-medium text-[#6B838E]">{label}</p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#EEF4F4]">
        <motion.div
          className={`h-full rounded-full ${bar}`}
          initial={{ width: 0 }}
          animate={{ width: `${loading ? 0 : share}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
      </div>
    </button>
  );
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[#EEF4F4] bg-[#F6FAFA] p-3">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#2C706E] ring-1 ring-[#2C706E]/10">
        <Icon className="size-4" />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8AA0AA]">
          {label}
        </p>
        <p className="mt-0.5 break-all text-[13px] font-semibold text-[#16303F]">
          {value || "Not available"}
        </p>
      </div>
    </div>
  );
}

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<
    AdminAppointmentRecord[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [selectedAppointment, setSelectedAppointment] =
    useState<AdminAppointmentRecord | null>(null);

  const [reloadKey, setReloadKey] = useState(0);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  // Load all platform appointments
  const loadAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminAppointments();

      setAppointments(data);
    } catch (error) {
      setError(getErrorMessage(error));
      setAppointments([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAppointments();
  }, [loadAppointments, reloadKey]);

  const refreshAppointments = () => {
    setRefreshing(true);
    setReloadKey((previous) => previous + 1);
  };

  // Appointment statistics
  const summary = useMemo(() => {
    return {
      total: appointments.length,
      pending: appointments.filter(
        (item) => item.status === "Pending",
      ).length,
      confirmed: appointments.filter(
        (item) => item.status === "Confirmed",
      ).length,
      completed: appointments.filter(
        (item) => item.status === "Completed",
      ).length,
      cancelled: appointments.filter(
        (item) => item.status === "Cancelled",
      ).length,
    };
  }, [appointments]);

  // Search and status filter
  const filteredAppointments = useMemo(() => {
    const normalizedQuery = search.toLowerCase();

    return appointments.filter((appointment) => {
      const matchesSearch =
        !normalizedQuery ||
        (appointment.patientName ?? "").toLowerCase().includes(normalizedQuery) ||
        (appointment.doctorName ?? "").toLowerCase().includes(normalizedQuery) ||
        (appointment.bookingReference ?? "")
          .toLowerCase()
          .includes(normalizedQuery);

      const matchesStatus =
        !status || appointment.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [appointments, search, status]);

  const clearFilters = () => {
    setQuery("");
    setSearch("");
    setStatus("");
  };

  const hasFilters = Boolean(query || status);

  const statCards = [
    {
      label: "Total appointments",
      filter: "",
      bar: "bg-[#2C706E]",
      value: summary.total,
      icon: CalendarDays,
      color: "bg-[#EAF3F3] text-[#2C706E] ring-[#2C706E]/10",
    },
    {
      label: "Pending",
      filter: "Pending",
      bar: "bg-amber-500",
      value: summary.pending,
      icon: Clock3,
      color: "bg-amber-50 text-amber-700 ring-amber-600/10",
    },
    {
      label: "Confirmed",
      filter: "Confirmed",
      bar: "bg-sky-500",
      value: summary.confirmed,
      icon: CheckCircle2,
      color: "bg-sky-50 text-sky-700 ring-sky-600/10",
    },
    {
      label: "Completed",
      filter: "Completed",
      bar: "bg-emerald-500",
      value: summary.completed,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
    },
    {
      label: "Cancelled",
      filter: "Cancelled",
      bar: "bg-rose-500",
      value: summary.cancelled,
      icon: X,
      color: "bg-rose-50 text-rose-700 ring-rose-600/10",
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-5 pb-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#16303F] via-[#193F5B] to-[#2C706E] p-5 text-white shadow-xl shadow-[#16303F]/15 sm:p-6"
        >
          <motion.div
            aria-hidden
            animate={{ x: [0, 30, 0], y: [0, 18, 0] }}
            transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-20 -right-12 size-60 rounded-full bg-white/10 blur-3xl"
          />
          <div className="pointer-events-none absolute right-24 -bottom-24 size-48 rounded-full border-[24px] border-white/5" />

          <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#B9D8D6] uppercase">
                Platform administration
              </p>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight">
                Appointments
              </h1>
              <p className="mt-1 text-xs text-white/70">
                Monitor and review all platform appointments.
              </p>
            </div>

            <Button
              size="sm"
              onClick={refreshAppointments}
              disabled={loading || refreshing}
              className="h-9 gap-2 self-start rounded-xl border border-white/20 bg-white/10 px-3.5 text-white hover:bg-white/20 sm:self-center"
            >
              <RefreshCw
                className={`size-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>
        </motion.div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-2xl border border-red-200/70 bg-red-50 p-3.5 sm:p-4">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-600" />

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-red-700">
                Unable to load appointments
              </p>
              <p className="mt-1 text-xs text-red-600">{error}</p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={refreshAppointments}
              className="h-8 shrink-0 text-xs"
            >
              Retry
            </Button>
          </div>
        )}

        {/* Statistics (click a card to filter) */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {statCards.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              className={index === 0 ? "col-span-2 h-full lg:col-span-1" : "h-full"}
            >
              <StatCard
                label={item.label}
                value={item.value}
                share={
                  summary.total ? (item.value / summary.total) * 100 : 0
                }
                icon={item.icon}
                color={item.color}
                bar={item.bar}
                active={status === item.filter}
                loading={loading}
                onClick={() => setStatus(item.filter)}
              />
            </motion.div>
          ))}
        </div>

        {/* Appointment Directory */}
        <section className="cs-card overflow-hidden rounded-2xl">
          <div className="space-y-4 border-b border-[#EEF4F4] px-4 py-5 sm:px-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-[15px] font-semibold tracking-tight text-[#16303F]">
                  Appointment directory
                </h2>
                <p className="mt-0.5 text-xs text-[#6B838E]">
                  Review patient bookings, doctors and appointment schedules.
                </p>
              </div>

              <DashboardStatusBadge tone="brand" className="shrink-0">
                {loading
                  ? "Loading..."
                  : `${filteredAppointments.length} appointment${filteredAppointments.length === 1 ? "" : "s"}`}
              </DashboardStatusBadge>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#8AA0AA]" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search patient, doctor or booking ID..."
                aria-label="Search appointments"
                className="h-10 rounded-xl border-[#E2ECEC] bg-[#F6FAFA] pl-10 text-sm focus-visible:border-[#2C706E] focus-visible:ring-[#2C706E]/15"
              />
            </div>

            {/* Active Filters */}
            {hasFilters && (
              <div className="flex flex-wrap items-center gap-2">
                {query && (
                  <DashboardStatusBadge tone="neutral" className="gap-1 pr-1.5">
                    Search: {query}
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                      className="ml-0.5 rounded-full p-0.5 text-[#6B838E] transition-colors hover:bg-white hover:text-[#193F5B]"
                    >
                      <X className="size-3" />
                    </button>
                  </DashboardStatusBadge>
                )}

                {status && (
                  <DashboardStatusBadge tone="neutral" className="gap-1 pr-1.5">
                    {status}
                    <button
                      type="button"
                      onClick={() => setStatus("")}
                      aria-label="Clear status filter"
                      className="ml-0.5 rounded-full p-0.5 text-[#6B838E] transition-colors hover:bg-white hover:text-[#193F5B]"
                    >
                      <X className="size-3" />
                    </button>
                  </DashboardStatusBadge>
                )}

                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold text-[#2C706E] transition hover:text-[#193F5B]"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          <div className="p-0">
            {/* Desktop Table */}
            <div className="cs-scroll hidden overflow-x-auto md:block">
              <table className="w-full min-w-[900px] border-collapse text-left">
                <thead className="border-b border-[#EAF1F1] bg-[#F6FAFA]">
                  <tr className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#647C87]">
                    <th className="px-4 py-3.5">Booking reference</th>
                    <th className="px-4 py-3.5">Patient</th>
                    <th className="px-4 py-3.5">Doctor</th>
                    <th className="px-4 py-3.5">Appointment date</th>
                    <th className="px-4 py-3.5">Consultation</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#EEF4F4]">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <tr key={index}>
                        {Array.from({ length: 7 }).map((__, cell) => (
                          <td key={cell} className="px-4 py-4">
                            <Skeleton className="h-4 w-full max-w-28 rounded-lg" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : !error && filteredAppointments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-14 text-center">
                        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#EAF3F3] text-[#2C706E] ring-1 ring-[#2C706E]/10">
                          <CalendarDays className="size-5" />
                        </span>

                        <p className="mt-3 text-sm font-semibold text-[#16303F]">
                          {appointments.length === 0
                            ? "No appointments yet"
                            : "No appointments found"}
                        </p>

                        <p className="mt-1 text-xs text-[#6B838E]">
                          {appointments.length === 0
                            ? "Platform bookings will appear here."
                            : "Try another search or change your filter."}
                        </p>
                      </td>
                    </tr>
                  ) : !error ? (
                    filteredAppointments.map((appointment) => (
                      <motion.tr
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={appointment._id}
                        className="group transition-colors hover:bg-[#F7FBFB]"
                      >
                        {/* Booking */}
                        <td className="px-4 py-3">
                          <p className="font-mono text-xs font-bold text-[#193F5B]">
                            {appointment.bookingReference || "Not available"}
                          </p>
                        </td>

                        {/* Patient */}
                        <td className="px-4 py-3">
                          <Person
                            name={appointment.patientName}
                            detail={appointment.patientEmail || "Email unavailable"}
                            color="bg-[#EAF3F3] text-[#2C706E]"
                          />
                        </td>

                        {/* Doctor */}
                        <td className="px-4 py-3">
                          <Person
                            name={appointment.doctorName}
                            detail={appointment.department || "Department unavailable"}
                            color="bg-sky-50 text-sky-700"
                          />
                        </td>

                        {/* Date and time */}
                        <td className="px-4 py-3">
                          <div className="flex items-start gap-2">
                            <CalendarDays className="mt-0.5 size-3.5 shrink-0 text-[#2C706E]" />

                            <div>
                              <p className="text-[13px] font-medium text-[#16303F]">
                                {appointment.startTime
                                  ? formatDay(appointment.scheduledAt)
                                  : formatDate(appointment.scheduledAt)}
                              </p>

                              {appointment.startTime && (
                                <p className="mt-1.5 flex items-center gap-1 text-xs text-[#6B838E]">
                                  <Clock3 className="size-3" />
                                  {appointment.startTime}
                                  {appointment.endTime
                                    ? ` - ${appointment.endTime}`
                                    : ""}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Consultation mode */}
                        <td className="px-4 py-3">
                          <DashboardStatusBadge tone="brand" className="font-medium">
                            {appointment.consultationMode || "Not available"}
                          </DashboardStatusBadge>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3">
                          <AppointmentStatusBadge
                            status={appointment.status}
                          />
                        </td>

                        {/* Action */}
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setSelectedAppointment(appointment)
                            }
                            className="h-8 gap-1.5 rounded-lg border-[#E2ECEC] px-2.5 text-xs text-[#2C706E] hover:bg-[#2C706E] hover:text-white"
                          >
                            <Eye className="size-3.5" />
                            View details
                          </Button>
                        </td>
                      </motion.tr>
                    ))
                  ) : null}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-4 md:hidden">
              {loading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="rounded-2xl border border-[#E2ECEC] bg-white p-4"
                  >
                    <div className="space-y-3">
                      <Skeleton className="h-5 w-2/3 rounded-lg" />
                      <Skeleton className="h-4 w-full rounded-lg" />
                      <Skeleton className="h-4 w-1/2 rounded-lg" />
                    </div>
                  </div>
                ))
              ) : !error && filteredAppointments.length === 0 ? (
                <div className="py-10 text-center">
                  <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#EAF3F3] text-[#2C706E] ring-1 ring-[#2C706E]/10">
                    <CalendarDays className="size-5" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-[#16303F]">
                    No appointments found
                  </p>
                </div>
              ) : !error ? (
                filteredAppointments.map((appointment) => (
                  <div
                    key={appointment._id}
                    className="rounded-2xl border border-[#E2ECEC] bg-white p-4 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_10px_24px_-20px_rgba(25,63,91,0.35)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8AA0AA]">
                          Booking reference
                        </p>

                        <p className="mt-1 break-all font-mono text-[13px] font-bold text-[#193F5B]">
                          {appointment.bookingReference || "Not available"}
                        </p>
                      </div>

                      <AppointmentStatusBadge
                        status={appointment.status}
                      />
                    </div>

                    <div className="my-3 border-t border-[#EEF4F4]" />

                    <div className="space-y-3">
                      {/* Patient */}
                      <div className="flex items-center gap-2.5">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF3F3] text-[#2C706E] ring-1 ring-[#2C706E]/10">
                          <UserRound className="size-4" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-[#8AA0AA]">
                            Patient
                          </p>

                          <p className="truncate text-[13px] font-semibold text-[#16303F]">
                            {appointment.patientName || "Not available"}
                          </p>

                          <p className="truncate text-xs text-[#8AA0AA]">
                            {appointment.patientEmail || "Email unavailable"}
                          </p>
                        </div>
                      </div>

                      {/* Doctor */}
                      <div className="flex items-center gap-2.5">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-600/10">
                          <Stethoscope className="size-4" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-[#8AA0AA]">
                            Doctor
                          </p>

                          <p className="truncate text-[13px] font-semibold text-[#16303F]">
                            {appointment.doctorName || "Not available"}
                          </p>

                          <p className="truncate text-xs text-[#8AA0AA]">
                            {appointment.department || "Department unavailable"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Schedule */}
                    <div className="mt-3 rounded-xl border border-[#EEF4F4] bg-[#F6FAFA] p-3">
                      <div className="flex items-center gap-2 text-xs text-[#16303F]">
                        <CalendarDays className="size-3.5 shrink-0 text-[#2C706E]" />
                        {formatDate(appointment.scheduledAt)}
                      </div>

                      {appointment.startTime && (
                        <div className="mt-2 flex items-center gap-2 text-xs text-[#5C7482]">
                          <Clock3 className="size-3.5 shrink-0 text-[#2C706E]" />
                          {appointment.startTime}
                          {appointment.endTime
                            ? ` - ${appointment.endTime}`
                            : ""}
                        </div>
                      )}

                      <div className="mt-2.5">
                        <DashboardStatusBadge tone="brand" className="font-medium">
                          {appointment.consultationMode || "Mode unavailable"}
                        </DashboardStatusBadge>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setSelectedAppointment(appointment)
                      }
                      className="mt-3 h-9 w-full gap-2 text-xs"
                    >
                      <Eye className="size-3.5" />
                      View appointment details
                    </Button>
                  </div>
                ))
              ) : null}
            </div>
          </div>
        </section>

        {/* Appointment Details Dialog */}
        <Dialog
          open={!!selectedAppointment}
          onOpenChange={(open) => {
            if (!open) setSelectedAppointment(null);
          }}
        >
          <DialogContent className="cs-scroll max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto rounded-2xl bg-white p-0 sm:max-w-2xl">
            {selectedAppointment && (
              <>
                <div className="border-b border-[#EEF4F4] bg-gradient-to-br from-[#F6FAFA] to-[#EAF3F3] p-5 sm:p-6">
                  <DialogHeader>
                    <DialogTitle className="text-base font-bold tracking-tight text-[#16303F]">
                      Appointment details
                    </DialogTitle>

                    <DialogDescription className="text-xs text-[#6B838E]">
                      Review patient, specialist and appointment information.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="mt-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8AA0AA]">
                      Booking reference
                    </p>

                    <p className="mt-1 break-all text-sm font-bold text-[#16303F]">
                      {selectedAppointment.bookingReference || "Not available"}
                    </p>
                  </div>

                  <div className="mt-3">
                    <AppointmentStatusBadge
                      status={selectedAppointment.status}
                    />
                  </div>
                </div>

                <div className="space-y-5 p-5 sm:p-6">
                  {/* Patient */}
                  <section>
                    <h4 className="mb-2.5 flex items-center gap-2 text-[13px] font-semibold text-[#16303F]">
                      <UserRound className="size-4 text-[#2C706E]" />
                      Patient information
                    </h4>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <DetailItem
                        icon={UserRound}
                        label="Patient name"
                        value={selectedAppointment.patientName}
                      />

                      <DetailItem
                        icon={Users}
                        label="Patient email"
                        value={selectedAppointment.patientEmail || ""}
                      />

                      <DetailItem
                        icon={Users}
                        label="Patient phone"
                        value={selectedAppointment.patientPhone || ""}
                      />
                    </div>
                  </section>

                  {/* Doctor */}
                  <section className="border-t border-[#EEF4F4] pt-4">
                    <h4 className="mb-2.5 flex items-center gap-2 text-[13px] font-semibold text-[#16303F]">
                      <Stethoscope className="size-4 text-[#2C706E]" />
                      Doctor information
                    </h4>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <DetailItem
                        icon={Stethoscope}
                        label="Doctor name"
                        value={selectedAppointment.doctorName}
                      />

                      <DetailItem
                        icon={Users}
                        label="Doctor email"
                        value={selectedAppointment.doctorEmail || ""}
                      />

                      <DetailItem
                        icon={Stethoscope}
                        label="Department"
                        value={selectedAppointment.department || ""}
                      />
                    </div>
                  </section>

                  {/* Appointment */}
                  <section className="border-t border-[#EEF4F4] pt-4">
                    <h4 className="mb-2.5 flex items-center gap-2 text-[13px] font-semibold text-[#16303F]">
                      <CalendarDays className="size-4 text-[#2C706E]" />
                      Appointment information
                    </h4>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <DetailItem
                        icon={CalendarDays}
                        label="Scheduled date"
                        value={formatDate(selectedAppointment.scheduledAt)}
                      />

                      <DetailItem
                        icon={Clock3}
                        label="Start time"
                        value={selectedAppointment.startTime || ""}
                      />

                      <DetailItem
                        icon={Clock3}
                        label="End time"
                        value={selectedAppointment.endTime || ""}
                      />

                      <DetailItem
                        icon={Stethoscope}
                        label="Consultation mode"
                        value={selectedAppointment.consultationMode || ""}
                      />

                      <DetailItem
                        icon={CalendarDays}
                        label="Booking created"
                        value={formatDate(selectedAppointment.createdAt)}
                      />
                    </div>
                  </section>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </MotionConfig>
  );
}
