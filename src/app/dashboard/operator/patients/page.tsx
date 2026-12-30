
import type { Metadata } from "next";
import {
  CalendarDays,
  CalendarCheck,
  Users,
  Mail,
  Clock3,
  UserRound,
} from "lucide-react";

import DashboardDataTable, {
  type DashboardColumn,
} from "@/components/dashboard/shared/DashboardDataTable";
import CompleteAppointmentButton from "@/components/dashboard/operator/CompleteAppointmentButton";
import DashboardPageHeader from "@/components/dashboard/shared/DashboardPageHeader";
import type { OperatorPatient } from "@/types/dashboard/operator.types";
import { getMyPatients } from "@/lib/actions/dashboard/operator.action";

export const metadata: Metadata = {
  title: "My Patients",
  description: "Patients booked with you on CareSync.",
};

type AppointmentPatient = {
  _id: string;
  date: string;
  startTime: string;
  endTime?: string;
  status?: string;
  patient: {
    _id: string;
    name: string;
    email: string;
  } | null;
};

const getAppointmentDate = (date: string, time: string) =>
  new Date(`${date}T${time || "00:00"}:00+06:00`);

const formatDate = (date: string | null) => {
  if (!date) return "Not scheduled";

  return new Date(`${date}T12:00:00+06:00`).toLocaleDateString(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  );
};

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

export default async function OperatorPatientsPage() {
  const result = await getMyPatients();

  const appointments = (
    result.success ? result.patients : []
  ) as AppointmentPatient[];

  const now = new Date();
  const patientMap = new Map<string, OperatorPatient>();

  appointments.forEach((appointment) => {
    const patient = appointment.patient;
    if (!patient) return;

    const appointmentDate = getAppointmentDate(
      appointment.date,
      appointment.startTime,
    );

    if (!patientMap.has(patient._id)) {
      patientMap.set(patient._id, {
        id: patient._id,
        name: patient.name,
        email: patient.email,
        lastVisitAt: null,
        nextAppointmentAt: null,
      });
    }

    const currentPatient = patientMap.get(patient._id)!;

    if (appointmentDate < now) {
      const currentLastVisit = currentPatient.lastVisitAt
        ? getAppointmentDate(currentPatient.lastVisitAt, "00:00")
        : null;

      if (!currentLastVisit || appointmentDate > currentLastVisit) {
        currentPatient.lastVisitAt = appointment.date;
      }
    } else {
      const currentNextAppointment = currentPatient.nextAppointmentAt
        ? getAppointmentDate(currentPatient.nextAppointmentAt, "00:00")
        : null;

      if (
        !currentNextAppointment ||
        appointmentDate < currentNextAppointment
      ) {
        currentPatient.nextAppointmentAt = appointment.date;
      }
    }
  });

  const patients = Array.from(patientMap.values());
  const confirmedAppointments = appointments.filter(
    (appointment) =>
      appointment.status === "Confirmed" && appointment.patient !== null,
  );

  const upcomingCount = patients.filter(
    (patient) => patient.nextAppointmentAt !== null,
  ).length;

  const previousCount = patients.filter(
    (patient) => patient.lastVisitAt !== null,
  ).length;

  const columns: DashboardColumn<OperatorPatient>[] = [
    {
      key: "name",
      header: "PATIENT INFORMATION",
      className: "min-w-[230px]",
      cell: (row) => (
        <div className="flex items-center gap-3 py-0.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-soft to-line text-[13px] font-bold text-brand ring-1 ring-brand/10 ring-inset">
            {getInitials(row.name)}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {row.name}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              Patient ID: {row.id.slice(-8)}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      header: "CONTACT",
      className: "min-w-[220px]",
      cell: (row) => (
        <div className="flex items-center gap-2 text-[13px] text-ink-soft">
          <Mail size={15} className="shrink-0 text-brand" />
          <span className="truncate">{row.email || "No email available"}</span>
        </div>
      ),
    },
    {
      key: "lastVisitAt",
      header: "LAST VISIT",
      className: "min-w-[145px]",
      cell: (row) => (
        <div className="flex items-center gap-2 text-[13px] text-ink-soft tabular-nums">
          <CalendarDays size={15} className="text-brand" />
          {formatDate(row.lastVisitAt)}
        </div>
      ),
    },
    {
      key: "nextAppointmentAt",
      header: "NEXT APPOINTMENT",
      className: "min-w-[175px]",
      cell: (row) =>
        row.nextAppointmentAt ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/70 bg-emerald-50 px-2.5 py-1 text-[11px] leading-none font-semibold text-emerald-700">
            <CalendarCheck size={13} />
            {formatDate(row.nextAppointmentAt)}
          </div>
        ) : (
          <span className="text-xs text-ink-muted">
            Not scheduled
          </span>
        ),
    },
  ];

  const stats = [
    {
      label: "Total Patients",
      value: patients.length,
      description: "Unique confirmed patients",
      icon: Users,
      iconClass: "bg-brand-soft text-brand ring-brand/10",
    },
    {
      label: "Upcoming Patients",
      value: upcomingCount,
      description: "With future appointments",
      icon: CalendarCheck,
      iconClass: "bg-sky-50 text-sky-700 ring-sky-600/10",
    },
    {
      label: "Previous Visits",
      value: previousCount,
      description: "With past appointments",
      icon: Clock3,
      iconClass: "bg-violet-50 text-violet-700 ring-violet-600/10",
    },
  ];

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <DashboardPageHeader
        eyebrow="Patient Management"
        title="My Patients"
        description="View and manage your confirmed patient records."
        actions={
          <div className="flex w-fit items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 shadow-[0_8px_20px_-16px_rgba(25,63,91,0.35)]">
            <Users size={15} className="text-brand" />
            <span className="text-xs font-semibold text-ink-soft">
              {patients.length} Patients
            </span>
          </div>
        }
      />

      {/* Error */}
      {!result.success && (
        <div className="rounded-2xl border border-red-200/80 bg-red-50/80 px-4 py-3 text-[13px] text-red-700">
          {result.message || "Failed to load patients."}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="group flex items-center gap-3.5 rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-line sm:p-5"
            >
              <div
                className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-105 ${stat.iconClass}`}
              >
                <Icon size={20} />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium text-ink-soft">
                  {stat.label}
                </p>
                <p className="mt-1 text-2xl leading-none font-bold tracking-tight text-ink tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-[11px] text-ink-muted">
                  {stat.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Patient Directory */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)]">
        <div className="flex flex-col justify-between gap-3 border-b border-line/70 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand ring-1 ring-brand/10 ring-inset">
              <Users size={20} />
            </span>

            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold tracking-tight text-ink">
                Patient Directory
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Patient details and appointment history.
              </p>
            </div>
          </div>

          <div className="flex w-fit items-center gap-1.5 rounded-full border border-line bg-surface/60 px-3 py-1.5 text-[11px] leading-none font-semibold text-ink-soft">
            <UserRound size={13} className="text-brand" />
            {patients.length} Records
          </div>
        </div>

        <DashboardDataTable
          columns={columns}
          rows={patients}
          getRowKey={(patient) => patient.id}
          emptyMessage="No confirmed patients found yet."
          className="rounded-none border-0 shadow-none"
        />
      </div>

      {/* Confirmed appointments */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)]">
        <div className="flex flex-col justify-between gap-3 border-b border-line/70 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand ring-1 ring-brand/10 ring-inset">
              <CalendarCheck size={20} />
            </span>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold tracking-tight text-ink">
                Confirmed Appointments
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Mark a consultation as completed after it takes place.
              </p>
            </div>
          </div>
          <span className="w-fit rounded-full border border-line bg-surface/60 px-3 py-1.5 text-[11px] leading-none font-semibold text-ink-soft">
            {confirmedAppointments.length} Confirmed
          </span>
        </div>

        {confirmedAppointments.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-ink-muted">
            No confirmed appointments to complete right now.
          </p>
        ) : (
          <ul className="divide-y divide-line/70">
            {confirmedAppointments.map((appointment) => (
              <li
                key={appointment._id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {appointment.patient?.name || "Unknown patient"}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {formatDate(appointment.date)} · {appointment.startTime}
                    {appointment.endTime ? `–${appointment.endTime}` : ""}
                  </p>
                </div>
                <CompleteAppointmentButton
                  appointmentId={appointment._id}
                  patientName={appointment.patient?.name || "patient"}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
