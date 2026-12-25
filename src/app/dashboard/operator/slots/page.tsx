
import { SlotFormDialog } from "./slot-form-dialog";
import { SlotsCalendar } from "./slots-calendar";
import type { Metadata } from "next";

import {
  CalendarDays,
  CalendarClock,
  ChevronRight,
  Clock3,
  ArrowUpRight,
  CalendarCheck,
  Video,
  MapPin,
  Banknote,
  CalendarPlus,
} from "lucide-react";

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
    return "border-amber-200 bg-amber-50 text-amber-700";
  }

  if (status === "cancelled") {
    return "border-red-200 bg-red-50 text-red-600";
  }

  return "border-emerald-200 bg-emerald-50 text-emerald-700";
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
      iconClass: "bg-blue-50 text-blue-600",
    },
    {
      title: "Available Slots",
      value: availableSlots,
      description: "Ready for patient booking",
      icon: CalendarCheck,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Booked Slots",
      value: bookedSlots,
      description: "Reserved consultation times",
      icon: Clock3,
      iconClass: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="min-h-full space-y-4 pb-5">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <span>Dashboard</span>
            <ChevronRight size={12} />
            <span className="text-[#3978ed]">Manage Slots</span>
          </div>

          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Manage Slots
          </h1>

          <p className="mt-1 text-xs text-muted-foreground">
            Organize your availability and manage consultation hours.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground md:flex">
            <CalendarClock size={14} className="text-[#3978ed]" />
            Weekly Schedule
          </div>

          <SlotFormDialog />
        </div>
      </section>

      {/* API Error */}
      {!result.success && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
          {result.message || "Unable to load your consultation slots."}
        </div>
      )}

      {/* Overview Cards */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {overview.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="group rounded-xl border border-border bg-background p-3.5 transition-all duration-200 hover:border-[#3978ed]/40"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    {item.title}
                  </p>

                  <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground">
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-lg p-2.5 ${item.iconClass}`}>
                  <Icon size={19} strokeWidth={1.8} />
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-2.5">
                <p className="text-[10px] text-muted-foreground">
                  {item.description}
                </p>

                <ArrowUpRight
                  size={14}
                  className="text-muted-foreground transition group-hover:text-[#3978ed]"
                />
              </div>
            </div>
          );
        })}
      </section>

      {/* Interactive Consultation Calendar */}
      <SlotsCalendar slots={slots} />

      {/* All Created Slots */}
      <section className="overflow-hidden rounded-xl border border-border bg-background">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-2.5 border-b border-border p-3.5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-1.5">
              <div className="rounded-lg bg-[#3978ed]/10 p-1.5 text-[#3978ed]">
                <CalendarClock size={16} />
              </div>

              <h2 className="text-sm font-bold text-foreground">
                All My Slots
              </h2>
            </div>

            <p className="mt-1 text-[10px] text-muted-foreground sm:ml-9">
              View all your created consultation slots.
            </p>
          </div>

          <div className="w-fit rounded-lg bg-[#3978ed]/10 px-2.5 py-1.5 text-[10px] font-semibold text-[#3978ed]">
            {totalSlots} {totalSlots === 1 ? "Slot" : "Slots"} Created
          </div>
        </div>

        {/* Slots List */}
        {sortedSlots.length > 0 ? (
          <div className="divide-y divide-border">
            {sortedSlots.map((slot, index) => (
              <div
                key={
                  slot._id ||
                  slot.id ||
                  `${slot.date}-${slot.startTime}-${index}`
                }
                className="flex flex-col gap-3 p-3.5 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between"
              >
                {/* Date and Time */}
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex size-10 shrink-0 flex-col items-center justify-center rounded-lg bg-[#3978ed]/10 text-[#3978ed]">
                    <CalendarDays size={16} />

                    <span className="mt-0.5 text-[9px] font-bold">
                      {slot.date.split("-")[2]}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-foreground">
                      {formatDate(slot.date)}
                    </h3>

                    <p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Clock3 size={11} />

                      {formatTime(slot.startTime)} -{" "}
                      {formatTime(slot.endTime)}
                    </p>
                  </div>
                </div>

                {/* Slot Information */}
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <div className="flex items-center gap-1.5">
                    {slot.mode === "online" ? (
                      <div className="rounded-lg bg-blue-50 p-1.5 text-blue-600">
                        <Video size={14} />
                      </div>
                    ) : (
                      <div className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600">
                        <MapPin size={14} />
                      </div>
                    )}

                    <div>
                      <p className="text-[9px] text-muted-foreground">
                        Mode
                      </p>

                      <p className="text-[11px] font-semibold text-foreground">
                        {slot.mode === "in-person"
                          ? "In-Person"
                          : "Online"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <div className="rounded-lg bg-amber-50 p-1.5 text-amber-600">
                      <Banknote size={14} />
                    </div>

                    <div>
                      <p className="text-[9px] text-muted-foreground">
                        Consultation Fee
                      </p>

                      <p className="text-[11px] font-bold text-foreground">
                        ৳{slot.fee}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`w-fit rounded-full border px-2.5 py-1 text-[9px] font-semibold capitalize ${getStatusStyle(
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
          <div className="flex flex-col items-center px-4 py-9 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-[#3978ed]/10 text-[#3978ed]">
              <CalendarPlus size={27} strokeWidth={1.5} />
            </div>

            <h3 className="mt-3 text-sm font-bold text-foreground">
              No slots created yet
            </h3>

            <p className="mt-1.5 max-w-sm text-[11px] leading-5 text-muted-foreground">
              Your created consultation slots will appear here. Start by
              adding your availability for patients.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
