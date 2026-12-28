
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
        <div className="flex items-center gap-3 py-0.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#eaf3f3] to-[#dceceb] text-[13px] font-bold text-[#2c706e] ring-1 ring-[#2c706e]/10 ring-inset">
            {getInitials(row.name)}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#16303f]">
              {row.name}
            </p>
            <p className="mt-0.5 text-[11px] text-[#8aa0aa]">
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
        <div className="flex items-center gap-2 text-[13px] text-[#4e6773]">
          <Mail size={15} className="shrink-0 text-[#378a88]" />
          <span className="truncate">{row.email || "No email available"}</span>
        </div>
      ),
    },
    {
      key: "lastVisitAt",
      header: "LAST VISIT",
      className: "min-w-[145px]",
      cell: (row) => (
        <div className="flex items-center gap-2 text-[13px] text-[#4e6773] tabular-nums">
          <CalendarDays size={15} className="text-[#378a88]" />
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
          <span className="text-xs text-[#8aa0aa]">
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
      iconClass: "bg-[#eaf3f3] text-[#2c706e] ring-[#2c706e]/10",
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
          <div className="flex w-fit items-center gap-2 rounded-full border border-[#e2ecec] bg-white px-3.5 py-2 shadow-[0_8px_20px_-16px_rgba(25,63,91,0.35)]">
            <Users size={15} className="text-[#2c706e]" />
            <span className="text-xs font-semibold text-[#4e6773]">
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
              className="group flex items-center gap-3.5 rounded-2xl border border-[#e2ecec] bg-white p-4 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#b9d8d6] sm:p-5"
            >
              <div
                className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-105 ${stat.iconClass}`}
              >
                <Icon size={20} />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium text-[#5c7482]">
                  {stat.label}
                </p>
                <p className="mt-1 text-2xl leading-none font-bold tracking-tight text-[#16303f] tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-[11px] text-[#8aa0aa]">
                  {stat.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Patient Directory */}
      <div className="overflow-hidden rounded-2xl border border-[#e2ecec] bg-white shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)]">
        <div className="flex flex-col justify-between gap-3 border-b border-[#eef4f4] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#eaf3f3] text-[#2c706e] ring-1 ring-[#2c706e]/10 ring-inset">
              <Users size={20} />
            </span>

            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold tracking-tight text-[#16303f]">
                Patient Directory
              </h2>
              <p className="mt-0.5 text-xs text-[#6b838e]">
                Patient details and appointment history.
              </p>
            </div>
          </div>

          <div className="flex w-fit items-center gap-1.5 rounded-full border border-[#e2ecec] bg-[#f6fafa] px-3 py-1.5 text-[11px] leading-none font-semibold text-[#4e6773]">
            <UserRound size={13} className="text-[#2c706e]" />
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
