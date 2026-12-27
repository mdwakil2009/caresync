
import type { Metadata } from "next";
import {
  CalendarDays,
  CalendarCheck,
  Users,
  Mail,
  Clock3,
  HeartPulse,
  UserRound,
} from "lucide-react";

import DashboardDataTable, {
  type DashboardColumn,
} from "@/components/dashboard/shared/DashboardDataTable";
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
        <div className="flex items-center gap-3 py-1">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-teal-50 text-sm font-bold text-teal-700 ring-1 ring-teal-100">
            {getInitials(row.name)}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-800">
              {row.name}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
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
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Mail size={15} className="shrink-0 text-slate-400" />
          <span className="truncate">{row.email || "No email available"}</span>
        </div>
      ),
    },
    {
      key: "lastVisitAt",
      header: "LAST VISIT",
      className: "min-w-[145px]",
      cell: (row) => (
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <CalendarDays size={15} className="text-slate-400" />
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
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-700">
            <CalendarCheck size={14} />
            {formatDate(row.nextAppointmentAt)}
          </div>
        ) : (
          <span className="text-xs text-slate-400">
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
      iconClass: "bg-teal-50 text-teal-700",
    },
    {
      label: "Upcoming Patients",
      value: upcomingCount,
      description: "With future appointments",
      icon: CalendarCheck,
      iconClass: "bg-blue-50 text-blue-600",
    },
    {
      label: "Previous Visits",
      value: previousCount,
      description: "With past appointments",
      icon: Clock3,
      iconClass: "bg-violet-50 text-violet-600",
    },
  ];

  return (
    <div className="space-y-4 pb-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-teal-700">
            <HeartPulse size={15} />
            PATIENT MANAGEMENT
          </div>

          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            My Patients
          </h1>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            View and manage your confirmed patient records.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
          <Users size={16} className="text-teal-600" />
          <span className="text-xs font-semibold text-slate-700">
            {patients.length} Patients
          </span>
        </div>
      </div>

      {/* Error */}
      {!result.success && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600">
          {result.message || "Failed to load patients."}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4"
            >
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${stat.iconClass}`}
              >
                <Icon size={19} />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  {stat.label}
                </p>
                <p className="mt-0.5 text-2xl font-bold leading-none text-slate-900">
                  {stat.value}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {stat.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Patient Directory */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Patient Directory
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Patient details and appointment history.
            </p>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-500">
            <UserRound size={14} />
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
    </div>
  );
}
