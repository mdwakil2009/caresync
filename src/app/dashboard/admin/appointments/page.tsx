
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

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const statusConfig: Record<
  AppointmentStatus,
  { label: string; className: string }
> = {
  Pending: {
    label: "Pending",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  Confirmed: {
    label: "Confirmed",
    className: "border-blue-200 bg-blue-50 text-blue-700",
  },
  Completed: {
    label: "Completed",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  Cancelled: {
    label: "Cancelled",
    className: "border-rose-200 bg-rose-50 text-rose-700",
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
    <Badge
      variant="outline"
      className={`whitespace-nowrap px-2 py-0.5 text-[10px] ${config.className}`}
    >
      {config.label}
    </Badge>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  loading,
}: {
  label: string;
  value: string | number;
  icon: ElementType;
  color: string;
  loading: boolean;
}) {
  return (
    <Card className="border-slate-200 shadow-none">
      <CardContent className="flex items-center justify-between p-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {loading ? <Skeleton className="h-6 w-12" /> : value}
          </p>
        </div>

        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${color}`}
        >
          <Icon className="size-4" />
        </div>
      </CardContent>
    </Card>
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
    <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-100 bg-slate-50/70 p-2.5">
      <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-white text-[#378A88]">
        <Icon className="size-3.5" />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] text-slate-400">{label}</p>
        <p className="mt-0.5 break-all text-[11px] font-semibold text-slate-700">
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
        appointment.patientName.toLowerCase().includes(normalizedQuery) ||
        appointment.doctorName.toLowerCase().includes(normalizedQuery) ||
        appointment.bookingReference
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
      value: summary.total,
      icon: CalendarDays,
      color: "bg-slate-100 text-slate-700",
    },
    {
      label: "Pending",
      value: summary.pending,
      icon: Clock3,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Confirmed",
      value: summary.confirmed,
      icon: CheckCircle2,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Completed",
      value: summary.completed,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Cancelled",
      value: summary.cancelled,
      icon: X,
      color: "bg-rose-50 text-rose-700",
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-4 pb-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-teal-700">
              <CalendarDays className="size-3.5" />
              Platform administration
            </div>

            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Appointments
            </h1>

            <p className="mt-1 text-xs text-slate-500">
              Monitor and review all platform appointments.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={refreshAppointments}
            disabled={loading || refreshing}
            className="h-9 gap-2 border-slate-200 hover:border-[#378A88] hover:bg-[#EAF5F3] hover:text-[#378A88]"
          >
            <RefreshCw
              className={`size-3.5 ${
                refreshing ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-600" />

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-rose-800">
                Unable to load appointments
              </p>
              <p className="mt-1 text-xs text-rose-700">{error}</p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={refreshAppointments}
              className="h-7 text-xs"
            >
              Retry
            </Button>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
          {statCards.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
            >
              <StatCard
                label={item.label}
                value={item.value}
                icon={item.icon}
                color={item.color}
                loading={loading}
              />
            </motion.div>
          ))}
        </div>

        {/* Appointment Directory */}
        <Card className="border-slate-200 shadow-none">
          <CardHeader className="space-y-3 p-4 pb-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-sm font-semibold text-slate-900">
                  Appointment directory
                </CardTitle>
                <p className="mt-1 text-xs text-slate-500">
                  Review patient bookings, doctors and appointment schedules.
                </p>
              </div>

              <Badge variant="secondary" className="shrink-0 text-[10px]">
                {loading
                  ? "Loading..."
                  : `${filteredAppointments.length} appointments`}
              </Badge>
            </div>

            {/* Search and Filter */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_170px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />

                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search patient, doctor or booking ID..."
                  className="h-9 pl-9 text-xs focus-visible:ring-[#378A88]"
                />
              </div>

              <Select
                value={status || "all"}
                onValueChange={(value) =>
                  setStatus(value === "all" ? "" : value)
                }
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>

                <SelectContent className="rounded-xl border-slate-200 bg-white shadow-xl">
                  {[
                    ["all", "All statuses"],
                    ["Pending", "Pending"],
                    ["Confirmed", "Confirmed"],
                    ["Completed", "Completed"],
                    ["Cancelled", "Cancelled"],
                  ].map(([value, label]) => (
                    <SelectItem
                      key={value}
                      value={value}
                      className="rounded-lg text-xs focus:bg-[#EAF5F3] focus:text-[#378A88]"
                    >
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Active Filters */}
            {hasFilters && (
              <div className="flex flex-wrap items-center gap-2">
                {query && (
                  <Badge variant="secondary" className="gap-1 text-[10px]">
                    Search: {query}
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                )}

                {status && (
                  <Badge variant="secondary" className="gap-1 text-[10px]">
                    {status}
                    <button
                      type="button"
                      onClick={() => setStatus("")}
                      aria-label="Clear status filter"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                )}

                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[11px] font-semibold text-teal-700 hover:text-[#193F5B]"
                >
                  Clear all
                </button>
              </div>
            )}
          </CardHeader>

          <CardContent className="p-0">
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[900px] text-left">
                <thead className="border-y border-slate-100 bg-slate-50/80">
                  <tr className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Booking reference</th>
                    <th className="px-4 py-3">Patient</th>
                    <th className="px-4 py-3">Doctor</th>
                    <th className="px-4 py-3">Appointment date</th>
                    <th className="px-4 py-3">Consultation</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <tr key={index}>
                        {Array.from({ length: 7 }).map((__, cell) => (
                          <td key={cell} className="px-4 py-4">
                            <Skeleton className="h-4 w-full max-w-28" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : !error && filteredAppointments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-14 text-center">
                        <CalendarDays className="mx-auto size-8 text-slate-300" />

                        <p className="mt-3 text-sm font-semibold text-slate-700">
                          {appointments.length === 0
                            ? "No appointments yet"
                            : "No appointments found"}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {appointments.length === 0
                            ? "Platform bookings will appear here."
                            : "Try another search or change your filter."}
                        </p>
                      </td>
                    </tr>
                  ) : !error ? (
                    filteredAppointments.map((appointment) => (
                      <tr
                        key={appointment._id}
                        className="group transition-colors hover:bg-[#F7FBFA]"
                      >
                        {/* Booking */}
                        <td className="px-4 py-4">
                          <p className="text-xs font-bold text-[#193F5B]">
                            {appointment.bookingReference || "Not available"}
                          </p>
                        </td>

                        {/* Patient */}
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EAF5F3] text-[#378A88]">
                              <UserRound className="size-4" />
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-slate-800">
                                {appointment.patientName || "Not available"}
                              </p>

                              <p className="mt-1 max-w-40 truncate text-[10px] text-slate-400">
                                {appointment.patientEmail || "Email unavailable"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Doctor */}
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                              <Stethoscope className="size-4" />
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-slate-800">
                                {appointment.doctorName || "Not available"}
                              </p>

                              <p className="mt-1 max-w-40 truncate text-[10px] text-slate-400">
                                {appointment.department || "Department unavailable"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Date and time */}
                        <td className="px-4 py-4">
                          <div className="flex items-start gap-2">
                            <CalendarDays className="mt-0.5 size-3.5 shrink-0 text-[#378A88]" />

                            <div>
                              <p className="text-xs font-medium text-slate-700">
                                {formatDate(appointment.scheduledAt)}
                              </p>

                              {appointment.startTime && (
                                <p className="mt-1 flex items-center gap-1 text-[10px] text-slate-400">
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
                        <td className="px-4 py-4">
                          <Badge
                            variant="outline"
                            className="border-[#D5EAE6] bg-[#F0F8F6] text-[10px] font-medium text-[#378A88]"
                          >
                            {appointment.consultationMode || "Not available"}
                          </Badge>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-4">
                          <AppointmentStatusBadge
                            status={appointment.status}
                          />
                        </td>

                        {/* Action */}
                        <td className="px-4 py-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setSelectedAppointment(appointment)
                            }
                            className="h-8 gap-1.5 border-slate-200 px-2.5 text-[11px] hover:border-[#378A88] hover:bg-[#EAF5F3] hover:text-[#378A88]"
                          >
                            <Eye className="size-3.5" />
                            View details
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : null}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-3 md:hidden">
              {loading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <Card
                    key={index}
                    className="border-slate-100 shadow-none"
                  >
                    <CardContent className="space-y-3 p-3">
                      <Skeleton className="h-5 w-2/3" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardContent>
                  </Card>
                ))
              ) : !error && filteredAppointments.length === 0 ? (
                <div className="py-10 text-center">
                  <CalendarDays className="mx-auto size-8 text-slate-300" />
                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    No appointments found
                  </p>
                </div>
              ) : !error ? (
                filteredAppointments.map((appointment) => (
                  <div
                    key={appointment._id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                          Booking reference
                        </p>

                        <p className="mt-1 break-all text-xs font-bold text-[#193F5B]">
                          {appointment.bookingReference || "Not available"}
                        </p>
                      </div>

                      <AppointmentStatusBadge
                        status={appointment.status}
                      />
                    </div>

                    <div className="my-3 border-t border-slate-100" />

                    <div className="space-y-3">
                      {/* Patient */}
                      <div className="flex items-center gap-2.5">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EAF5F3] text-[#378A88]">
                          <UserRound className="size-4" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-[10px] text-slate-400">
                            Patient
                          </p>

                          <p className="truncate text-xs font-semibold text-slate-800">
                            {appointment.patientName || "Not available"}
                          </p>

                          <p className="truncate text-[10px] text-slate-400">
                            {appointment.patientEmail || "Email unavailable"}
                          </p>
                        </div>
                      </div>

                      {/* Doctor */}
                      <div className="flex items-center gap-2.5">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                          <Stethoscope className="size-4" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-[10px] text-slate-400">
                            Doctor
                          </p>

                          <p className="truncate text-xs font-semibold text-slate-800">
                            {appointment.doctorName || "Not available"}
                          </p>

                          <p className="truncate text-[10px] text-slate-400">
                            {appointment.department || "Department unavailable"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Schedule */}
                    <div className="mt-3 rounded-lg bg-slate-50 p-3">
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <CalendarDays className="size-3.5 text-[#378A88]" />
                        {formatDate(appointment.scheduledAt)}
                      </div>

                      {appointment.startTime && (
                        <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                          <Clock3 className="size-3.5 text-[#378A88]" />
                          {appointment.startTime}
                          {appointment.endTime
                            ? ` - ${appointment.endTime}`
                            : ""}
                        </div>
                      )}

                      <div className="mt-2">
                        <Badge
                          variant="outline"
                          className="border-[#D5EAE6] bg-white text-[10px] text-[#378A88]"
                        >
                          {appointment.consultationMode || "Mode unavailable"}
                        </Badge>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setSelectedAppointment(appointment)
                      }
                      className="mt-3 h-9 w-full gap-2 border-[#D5EAE6] text-xs text-[#378A88] hover:bg-[#EAF5F3]"
                    >
                      <Eye className="size-3.5" />
                      View appointment details
                    </Button>
                  </div>
                ))
              ) : null}
            </div>
          </CardContent>
        </Card>

        {/* Appointment Details Dialog */}
        <Dialog
          open={!!selectedAppointment}
          onOpenChange={(open) => {
            if (!open) setSelectedAppointment(null);
          }}
        >
          <DialogContent className="max-h-[88vh] overflow-y-auto p-0 sm:max-w-lg">
            {selectedAppointment && (
              <>
                <div className="border-b border-slate-100 bg-slate-50 p-4">
                  <DialogHeader>
                    <DialogTitle className="text-base font-bold text-[#193F5B]">
                      Appointment details
                    </DialogTitle>

                    <DialogDescription className="text-xs">
                      Review patient, specialist and appointment information.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="mt-3">
                    <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                      Booking reference
                    </p>

                    <p className="mt-1 break-all text-sm font-bold text-slate-900">
                      {selectedAppointment.bookingReference || "Not available"}
                    </p>
                  </div>

                  <div className="mt-3">
                    <AppointmentStatusBadge
                      status={selectedAppointment.status}
                    />
                  </div>
                </div>

                <div className="space-y-4 p-4">
                  {/* Patient */}
                  <section>
                    <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-900">
                      <UserRound className="size-4 text-[#378A88]" />
                      Patient information
                    </h4>

                    <div className="grid grid-cols-2 gap-2">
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
                  <section className="border-t border-slate-100 pt-3">
                    <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-900">
                      <Stethoscope className="size-4 text-[#378A88]" />
                      Doctor information
                    </h4>

                    <div className="grid grid-cols-2 gap-2">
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
                  <section className="border-t border-slate-100 pt-3">
                    <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-900">
                      <CalendarDays className="size-4 text-[#378A88]" />
                      Appointment information
                    </h4>

                    <div className="grid grid-cols-2 gap-2">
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
