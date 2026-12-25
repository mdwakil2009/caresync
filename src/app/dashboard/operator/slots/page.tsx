import { SlotFormDialog } from "./slot-form-dialog";
import type { Metadata } from "next";
import {
  CalendarDays,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Plus,
  SlidersHorizontal,
  Video,
  MapPin,
  MoreHorizontal,
  Search,
  ArrowUpRight,
  CalendarCheck,
  CircleDashed,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Manage Slots",
  description: "Create and manage your consultation slots.",
};

const weekDays = [
  { name: "Mon", date: "01" },
  { name: "Tue", date: "02" },
  { name: "Wed", date: "03" },
  { name: "Thu", date: "04" },
  { name: "Fri", date: "05" },
  { name: "Sat", date: "06" },
  { name: "Sun", date: "07" },
];

const timeSlots = [
  "08 AM",
  "09 AM",
  "10 AM",
  "11 AM",
  "12 PM",
  "01 PM",
  "02 PM",
  "03 PM",
  "04 PM",
  "05 PM",
];

const miniCalendarDays = [
  null, null, null, null, null, null, null,
  1, 2, 3, 4, 5, 6, 7,
  8, 9, 10, 11, 12, 13, 14,
  15, 16, 17, 18, 19, 20, 21,
  22, 23, 24, 25, 26, 27, 28,
  29, 30, 31, null, null, null, null,
];

const overview = [
  {
    title: "Total Slots",
    value: "—",
    description: "All created time slots",
    icon: CalendarDays,
    iconClass: "bg-blue-50 text-blue-600",
  },
  {
    title: "Available Slots",
    value: "—",
    description: "Ready for patient booking",
    icon: CalendarCheck,
    iconClass: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Booked Slots",
    value: "—",
    description: "Reserved consultation times",
    icon: Clock3,
    iconClass: "bg-amber-50 text-amber-600",
  },
];

export default function OperatorSlotsPage() {
  return (
    <div className="min-h-full space-y-6 pb-8">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <span>Dashboard</span>
            <ChevronRight size={13} />
            <span className="text-[#3978ed]">Manage Slots</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Manage Slots
          </h1>

          <p className="mt-1.5 text-sm text-muted-foreground">
            Organize your availability and manage consultation hours.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden items-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-muted-foreground md:flex">
            <CalendarClock size={16} className="text-[#3978ed]" />
            Weekly Schedule
          </div>

          <SlotFormDialog />
        </div>
      </section>

      {/* Overview Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {overview.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="group rounded-2xl border border-border bg-background p-5 transition-all duration-200 hover:border-[#3978ed]/40"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {item.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.iconClass}`}>
                  <Icon size={21} strokeWidth={1.8} />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
                <p className="text-xs text-muted-foreground">
                  {item.description}
                </p>
                <ArrowUpRight
                  size={15}
                  className="text-muted-foreground transition group-hover:text-[#3978ed]"
                />
              </div>
            </div>
          );
        })}
      </section>

      {/* Main Calendar */}
      <section className="overflow-hidden rounded-2xl border border-border bg-background">
        {/* Calendar Header */}
        <div className="flex flex-col gap-4 border-b border-border p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-[#3978ed]/10 p-2 text-[#3978ed]">
                <CalendarDays size={19} />
              </div>
              <h2 className="text-base font-bold text-foreground sm:text-lg">
                Consultation Calendar
              </h2>
            </div>

            <p className="mt-2 text-xs text-muted-foreground sm:ml-11">
              View and organize your weekly consultation availability.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-xl border border-border p-1">
              <button
                type="button"
                disabled
                aria-label="Previous week"
                className="rounded-lg p-2 text-muted-foreground opacity-40"
              >
                <ChevronLeft size={17} />
              </button>

              <span className="px-3 text-xs font-semibold text-foreground">
                This Week
              </span>

              <button
                type="button"
                disabled
                aria-label="Next week"
                className="rounded-lg p-2 text-muted-foreground opacity-40"
              >
                <ChevronRight size={17} />
              </button>
            </div>

            <button
              type="button"
              disabled
              className="flex cursor-not-allowed items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-xs font-medium text-muted-foreground opacity-70"
            >
              <SlidersHorizontal size={15} />
              Filters
            </button>

            <button
              type="button"
              disabled
              aria-label="Search slots"
              className="rounded-xl border border-border p-2.5 text-muted-foreground opacity-70"
            >
              <Search size={16} />
            </button>
          </div>
        </div>

        {/* Calendar Content */}
        <div className="grid grid-cols-1 xl:grid-cols-[245px_minmax(0,1fr)]">
          {/* Sidebar */}
          <aside className="space-y-7 border-b border-border p-4 sm:p-5 xl:border-b-0 xl:border-r">
            {/* Mini Calendar */}
            <div>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Calendar
                  </h3>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Monthly overview
                  </p>
                </div>

                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled
                    aria-label="Previous month"
                    className="rounded-lg border border-border p-1.5 text-muted-foreground opacity-40"
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <button
                    type="button"
                    disabled
                    aria-label="Next month"
                    className="rounded-lg border border-border p-1.5 text-muted-foreground opacity-40"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>

              <div className="mb-3 grid grid-cols-7 text-center">
                {["M", "T", "W", "T", "F", "S", "S"].map(
                  (day, index) => (
                    <span
                      key={`${day}-${index}`}
                      className="py-2 text-[10px] font-semibold text-muted-foreground"
                    >
                      {day}
                    </span>
                  ),
                )}
              </div>

              <div className="grid grid-cols-7 gap-y-1 text-center">
                {miniCalendarDays.map((day, index) => (
                  <div key={index} className="flex justify-center">
                    {day ? (
                      <span
                        className="flex size-8 items-center justify-center rounded-lg text-xs text-muted-foreground"
                      >
                        {day}
                      </span>
                    ) : (
                      <span className="size-8" />
                    )}
                  </div>
                ))}
              </div>

              <p className="mt-3 text-center text-[10px] text-muted-foreground">
                Calendar navigation will be enabled with date selection.
              </p>
            </div>

            {/* Consultation Types */}
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Consultation Mode
                  </h3>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Your appointment types
                  </p>
                </div>

                <MoreHorizontal
                  size={18}
                  className="text-muted-foreground"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-xl border border-border p-3">
                  <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                    <Video size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground">
                      Online
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      Video consultation
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-border p-3">
                  <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-600">
                    <MapPin size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground">
                      In-Person
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      Clinic consultation
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Helpful Note */}
            <div className="rounded-xl bg-[#3978ed]/[0.06] p-4">
              <div className="flex items-center gap-2 text-[#3978ed]">
                <CircleDashed size={16} />
                <p className="text-xs font-semibold">Schedule tip</p>
              </div>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Create separate availability slots for online and in-person
                consultations.
              </p>
            </div>
          </aside>

          {/* Weekly Schedule */}
          <div className="min-w-0">
            {/* Week Days */}
            <div className="overflow-x-auto">
              <div className="min-w-[760px]">
                <div className="grid grid-cols-[66px_repeat(7,minmax(0,1fr))] border-b border-border">
                  <div className="flex items-center justify-center border-r border-border px-2 py-4">
                    <Clock3
                      size={15}
                      className="text-muted-foreground"
                    />
                  </div>

                  {weekDays.map((day) => (
                    <div
                      key={day.name}
                      className="border-r border-border px-1 py-3 text-center last:border-r-0"
                    >
                      <p className="text-[10px] font-medium text-muted-foreground">
                        {day.name}
                      </p>
                      <p className="mt-1 text-sm font-bold text-foreground">
                        {day.date}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Time Grid */}
                <div className="grid grid-cols-[66px_repeat(7,minmax(0,1fr))]">
                  {timeSlots.map((time) => (
                    <div key={time} className="contents">
                      <div className="flex h-[76px] justify-center border-r border-b border-border pt-2">
                        <span className="text-[10px] font-medium text-muted-foreground">
                          {time}
                        </span>
                      </div>

                      {weekDays.map((day) => (
                        <div
                          key={`${day.name}-${time}`}
                          className="h-[76px] border-r border-b border-dashed border-border/80 transition-colors last:border-r-0 hover:bg-[#3978ed]/[0.025]"
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Empty State */}
            <div className="flex flex-col items-center px-5 py-12 text-center sm:py-16">
              <div className="relative">
                <div className="flex size-[76px] items-center justify-center rounded-[24px] bg-[#3978ed]/10 text-[#3978ed]">
                  <CalendarClock size={34} strokeWidth={1.5} />
                </div>

                <div className="absolute -right-2 -top-2 flex size-7 items-center justify-center rounded-full border-4 border-background bg-emerald-500 text-white">
                  <Plus size={13} />
                </div>
              </div>

              <h3 className="mt-5 text-base font-bold text-foreground">
                Your schedule starts here
              </h3>

              <p className="mt-2 max-w-sm text-xs leading-6 text-muted-foreground sm:text-sm">
                No consultation slots have been created yet. Set your
                availability to allow patients to book appointments with you.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={14} className="text-[#3978ed]" />
                  Select a date
                </span>
                <span className="hidden text-border sm:inline">•</span>
                <span className="flex items-center gap-1.5">
                  <Clock3 size={14} className="text-[#3978ed]" />
                  Set your time
                </span>
                <span className="hidden text-border sm:inline">•</span>
                <span className="flex items-center gap-1.5">
                  <Video size={14} className="text-[#3978ed]" />
                  Choose a mode
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
