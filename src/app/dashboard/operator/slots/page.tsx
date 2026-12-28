
import { SlotFormDialog } from "./slot-form-dialog";
import { SlotsCalendar } from "./slots-calendar";
import type { Metadata } from "next";

import {
  CalendarDays,
  CalendarClock,
  Clock3,
  ArrowUpRight,
  CalendarCheck,
  Video,
  MapPin,
  Banknote,
  CalendarPlus,
} from "lucide-react";

import DashboardPageHeader from "@/components/dashboard/shared/DashboardPageHeader";
import { getOwnDoctorSlots } from "@/lib/actions/dashboard/operator.action";

export const metadata: Metadata = {
  title: "Manage Slots",
  description: "Create and manage your consultation slots.",
};

type Slot = {
  _id?: string;
  id?: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: "online" | "in-person";
  status: string;
};

function formatTime(time: string) {
  const [hourString, minute] = time.split(":");
  const hour = Number(hourString);
  const period = hour >= 12 ? "PM" : "AM";
  const formattedHour = hour % 12 || 12;

  return `${String(formattedHour).padStart(2, "0")}:${minute} ${period}`;
}

function formatDate(dateString: string) {
  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status: string) {
  if (status === "booked") {
    return "border-amber-200/70 bg-amber-50 text-amber-700";
  }

  if (status === "cancelled") {
    return "border-red-200/70 bg-red-50 text-red-600";
  }

  return "border-emerald-200/70 bg-emerald-50 text-emerald-700";
}

export default async function OperatorSlotsPage() {
  const result = await getOwnDoctorSlots();

  const slots: Slot[] = result.success
    ? (result.slots as Slot[])
    : [];

  const sortedSlots = [...slots].sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      a.startTime.localeCompare(b.startTime),
  );

  const totalSlots = slots.length;

  const availableSlots = slots.filter(
    (slot) => slot.status === "available",
  ).length;

  const bookedSlots = slots.filter(
    (slot) => slot.status === "booked",
  ).length;

  const overview = [
    {
      title: "Total Slots",
      value: totalSlots,
      description: "All created time slots",
      icon: CalendarDays,
      iconClass: "bg-[#eaf3f3] text-[#2c706e] ring-[#2c706e]/10",
    },
    {
      title: "Available Slots",
      value: availableSlots,
      description: "Ready for patient booking",
      icon: CalendarCheck,
      iconClass: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
    },
    {
      title: "Booked Slots",
      value: bookedSlots,
      description: "Reserved consultation times",
      icon: Clock3,
      iconClass: "bg-amber-50 text-amber-700 ring-amber-600/10",
    },
  ];

  return (
    <div className="min-h-full space-y-6 pb-6">
      {/* Page Header */}
      <DashboardPageHeader
        eyebrow="Operator Console"
        title="Manage Slots"
        description="Organize your availability and manage consultation hours."
        actions={
          <>
            <div className="hidden items-center gap-1.5 rounded-full border border-[#e2ecec] bg-white px-3.5 py-2 text-xs font-semibold text-[#4e6773] shadow-[0_8px_20px_-16px_rgba(25,63,91,0.35)] md:flex">
              <CalendarClock size={14} className="text-[#2c706e]" />
              Weekly Schedule
            </div>

            <SlotFormDialog />
          </>
        }
      />

      {/* API Error */}
      {!result.success && (
        <div className="rounded-2xl border border-red-200/80 bg-red-50/80 px-4 py-3 text-[13px] text-red-700">
          {result.message || "Unable to load your consultation slots."}
        </div>
      )}

      {/* Overview Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {overview.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="group relative overflow-hidden rounded-2xl border border-[#e2ecec] bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#b9d8d6] hover:shadow-[0_2px_4px_rgba(22,48,63,0.04),0_24px_44px_-24px_rgba(25,63,91,0.38)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[12.5px] font-medium text-[#5c7482]">
                    {item.title}
                  </p>

                  <h2 className="mt-3 text-[1.75rem] leading-none font-bold tracking-tight text-[#16303f] tabular-nums">
                    {item.value}
                  </h2>
                </div>

                <div
                  className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-105 ${item.iconClass}`}
                >
                  <Icon size={20} strokeWidth={1.8} />
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[#eef4f4] pt-3">
                <p className="text-xs text-[#6b838e]">
                  {item.description}
                </p>

                <ArrowUpRight
                  size={14}
                  className="text-[#8aa0aa] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#2c706e]"
                />
              </div>
            </div>
          );
        })}
      </section>

      {/* Interactive Consultation Calendar */}
      <SlotsCalendar slots={slots} />

      {/* All Created Slots */}
      <section className="overflow-hidden rounded-2xl border border-[#e2ecec] bg-white shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)]">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#eef4f4] px-5 py-4 sm:flex-row sm:items-center sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#eaf3f3] text-[#2c706e] ring-1 ring-[#2c706e]/10 ring-inset">
              <CalendarClock size={20} />
            </span>

            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold tracking-tight text-[#16303f]">
                All My Slots
              </h2>

              <p className="mt-0.5 text-xs leading-relaxed text-[#6b838e]">
                View all your created consultation slots.
              </p>
            </div>
          </div>

          <div className="w-fit rounded-full border border-[#2c706e]/15 bg-[#eaf3f3] px-3 py-1.5 text-[11px] leading-none font-semibold text-[#193f5b]">
            {totalSlots} {totalSlots === 1 ? "Slot" : "Slots"} Created
          </div>
        </div>

        {/* Slots List */}
        {sortedSlots.length > 0 ? (
          <div className="divide-y divide-[#eef4f4]">
            {sortedSlots.map((slot, index) => (
              <div
                key={
                  slot._id ||
                  slot.id ||
                  `${slot.date}-${slot.startTime}-${index}`
                }
                className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-[#f7fbfb] sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                {/* Date and Time */}
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-11 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[#eaf3f3] to-[#dceceb] text-[#2c706e] ring-1 ring-[#2c706e]/10 ring-inset">
                    <CalendarDays size={15} />

                    <span className="mt-0.5 text-[10px] leading-none font-bold tabular-nums">
                      {slot.date.split("-")[2]}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-[13px] font-semibold text-[#16303f]">
                      {formatDate(slot.date)}
                    </h3>

                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#6b838e] tabular-nums">
                      <Clock3 size={12} className="text-[#378a88]" />

                      {formatTime(slot.startTime)} -{" "}
                      {formatTime(slot.endTime)}
                    </p>
                  </div>
                </div>

                {/* Slot Information */}
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <div className="flex items-center gap-2">
                    {slot.mode === "online" ? (
                      <div className="rounded-xl bg-sky-50 p-2 text-sky-700 ring-1 ring-sky-600/10 ring-inset">
                        <Video size={14} />
                      </div>
                    ) : (
                      <div className="rounded-xl bg-emerald-50 p-2 text-emerald-700 ring-1 ring-emerald-600/10 ring-inset">
                        <MapPin size={14} />
                      </div>
                    )}

                    <div>
                      <p className="text-[11px] text-[#6b838e]">
                        Mode
                      </p>

                      <p className="text-xs font-semibold text-[#16303f]">
                        {slot.mode === "in-person"
                          ? "In-Person"
                          : "Online"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="rounded-xl bg-amber-50 p-2 text-amber-700 ring-1 ring-amber-600/10 ring-inset">
                      <Banknote size={14} />
                    </div>

                    <div>
                      <p className="text-[11px] text-[#6b838e]">
                        Consultation Fee
                      </p>

                      <p className="text-xs font-bold text-[#16303f] tabular-nums">
                        ৳{slot.fee}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`w-fit rounded-full border px-2.5 py-1 text-[11px] leading-none font-semibold capitalize ${getStatusStyle(
                      slot.status,
                    )}`}
                  >
                    {slot.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center px-4 py-10 text-center sm:py-12">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-[#eaf3f3] text-[#2c706e] ring-1 ring-[#2c706e]/10 ring-inset">
              <CalendarPlus size={26} strokeWidth={1.5} />
            </div>

            <h3 className="mt-4 text-[15px] font-semibold tracking-tight text-[#16303f]">
              No slots created yet
            </h3>

            <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-[#647c87]">
              Your created consultation slots will appear here. Start by
              adding your availability for patients.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
