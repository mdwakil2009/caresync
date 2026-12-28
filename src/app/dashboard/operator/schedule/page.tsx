import type { Metadata } from "next";
import {
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  Clock3,
} from "lucide-react";

import DashboardPageHeader from "@/components/dashboard/shared/DashboardPageHeader";
import DashboardReveal from "@/components/dashboard/shared/DashboardReveal";
import DashboardStatCard from "@/components/dashboard/shared/DashboardStatCard";
import { getOwnDoctorSlots } from "@/lib/actions/dashboard/operator.action";

import { SlotFormDialog } from "../slots/slot-form-dialog";
import type { DoctorSlot } from "../slots/slot-form-dialog";
import { SlotsCalendar } from "../slots/slots-calendar";

export const metadata: Metadata = {
  title: "My Schedule",
  description: "Your daily consultation schedule and availability.",
};

type ScheduleSlot = DoctorSlot & {
  status: string;
};

function getDhakaToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function formatTodayLabel() {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

export default async function OperatorSchedulePage() {
  const result = await getOwnDoctorSlots();

  const slots: ScheduleSlot[] = result.success
    ? (result.slots as ScheduleSlot[])
    : [];

  const today = getDhakaToday();

  const totalSlots = slots.length;

  const availableSlots = slots.filter(
    (slot) => slot.status === "available",
  ).length;

  const bookedSlots = slots.filter(
    (slot) => slot.status === "booked",
  ).length;

  const todaysSlots = slots.filter(
    (slot) => slot.date === today,
  ).length;

  const stats = [
    {
      title: "Total Slots",
      value: String(totalSlots),
      description: "All consultation slots created",
      icon: CalendarDays,
      tone: "brand" as const,
    },
    {
      title: "Available Slots",
      value: String(availableSlots),
      description: "Open and ready for booking",
      icon: CalendarCheck,
      tone: "emerald" as const,
    },
    {
      title: "Booked Slots",
      value: String(bookedSlots),
      description: "Reserved by confirmed patients",
      icon: CalendarClock,
      tone: "amber" as const,
    },
    {
      title: "Today's Slots",
      value: String(todaysSlots),
      description: "Consultations scheduled today",
      icon: Clock3,
      tone: "blue" as const,
    },
  ];

  return (
    <div className="space-y-6 pb-6">
      {/* Page Header */}
      <DashboardPageHeader
        eyebrow="Operator Console"
        title="My Schedule"
        description="Plan your consultation hours, review booked visits, and keep your daily availability up to date."
        actions={
          <>
            <div className="flex items-center gap-2.5 rounded-2xl border border-[#e2ecec] bg-white px-3.5 py-2.5 shadow-[0_8px_20px_-16px_rgba(25,63,91,0.35)]">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#eaf3f3] text-[#2c706e] ring-1 ring-[#2c706e]/10 ring-inset">
                <CalendarDays size={15} />
              </span>

              <div className="leading-tight">
                <p className="text-[10px] font-bold tracking-[0.12em] text-[#7c939e] uppercase">
                  Today
                </p>
                <p className="mt-0.5 text-xs font-semibold text-[#193f5b]">
                  {formatTodayLabel()}
                </p>
              </div>
            </div>

            <SlotFormDialog />
          </>
        }
      />

      {/* API Error */}
      {!result.success && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200/80 bg-red-50/80 px-4 py-3 text-[13px] text-red-700"
        >
          {result.message || "Unable to load your consultation schedule."}
        </div>
      )}

      {/* Schedule Statistics */}
      <DashboardReveal>
        <section aria-label="Schedule statistics">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <DashboardStatCard key={stat.title} {...stat} />
            ))}
          </div>
        </section>
      </DashboardReveal>

      {/* Interactive Schedule Calendar + Daily Agenda */}
      <DashboardReveal delay={0.08}>
        <SlotsCalendar
          slots={slots}
          showMonthlySummary={false}
          title="Schedule Calendar"
          description="Pick a date to review and manage that day's consultation slots."
        />
      </DashboardReveal>
    </div>
  );
}
