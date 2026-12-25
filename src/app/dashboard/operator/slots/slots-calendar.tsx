
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Video,
  MapPin,
  CalendarCheck,
  CircleDashed,
  CheckCircle2,
  CalendarRange,
  Pencil,
  Trash2,
  Loader2,
} from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
  deleteDoctorSlot,
} from "@/lib/actions/dashboard/operator.action";

import {
  SlotFormDialog,
  type DoctorSlot,
} from "./slot-form-dialog";

type Slot = DoctorSlot & {
  status: string;
};

type Props = {
  slots: Slot[];
};

type CalendarDay = {
  date: string;
  day: number;
  isCurrentMonth: boolean;
};

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getDhakaToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function getCalendarDays(monthOffset: number): CalendarDay[] {
  const [year, month] = getDhakaToday().split("-").map(Number);

  const targetMonth = new Date(
    Date.UTC(year, month - 1 + monthOffset, 1),
  );

  const targetYear = targetMonth.getUTCFullYear();
  const targetMonthIndex = targetMonth.getUTCMonth();

  const firstDay = new Date(
    Date.UTC(targetYear, targetMonthIndex, 1),
  );

  const mondayOffset = (firstDay.getUTCDay() + 6) % 7;

  const daysInMonth = new Date(
    Date.UTC(targetYear, targetMonthIndex + 1, 0),
  ).getUTCDate();

  const totalCells = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;

  const startDate = new Date(
    Date.UTC(targetYear, targetMonthIndex, 1 - mondayOffset),
  );

  return Array.from({ length: totalCells }, (_, index) => {
    const date = new Date(startDate);
    date.setUTCDate(startDate.getUTCDate() + index);

    return {
      date: date.toISOString().slice(0, 10),
      day: date.getUTCDate(),
      isCurrentMonth: date.getUTCMonth() === targetMonthIndex,
    };
  });
}

function formatTime(time: string) {
  const [hourString, minute] = time.split(":");
  const hour = Number(hourString);

  const period = hour >= 12 ? "PM" : "AM";
  const formattedHour = hour % 12 || 12;

  return `${String(formattedHour).padStart(2, "0")}:${minute} ${period}`;
}

function formatFullDate(dateString: string) {
  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    },
  );
}

function getMonthLabel(monthOffset: number) {
  const [year, month] = getDhakaToday().split("-").map(Number);

  return new Date(Date.UTC(year, month - 1 + monthOffset, 1))
    .toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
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

export function SlotsCalendar({ slots }: Props) {
  const router = useRouter();

  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState(getDhakaToday);

  const [slotToDelete, setSlotToDelete] = useState<Slot | null>(null);
  const [deletingSlotId, setDeletingSlotId] = useState<string | null>(null);

  const calendarDays = useMemo(
    () => getCalendarDays(monthOffset),
    [monthOffset],
  );

  const today = getDhakaToday();

  const monthSlots = useMemo(() => {
    const visibleDates = new Set(
      calendarDays
        .filter((day) => day.isCurrentMonth)
        .map((day) => day.date),
    );

    return slots.filter((slot) => visibleDates.has(slot.date));
  }, [slots, calendarDays]);

  const slotsByDate = useMemo(() => {
    const grouped = new Map<string, Slot[]>();

    slots.forEach((slot) => {
      const existing = grouped.get(slot.date) || [];
      existing.push(slot);
      grouped.set(slot.date, existing);
    });

    return grouped;
  }, [slots]);

  const selectedSlots = useMemo(() => {
    return [...(slotsByDate.get(selectedDate) || [])].sort((a, b) =>
      a.startTime.localeCompare(b.startTime),
    );
  }, [slotsByDate, selectedDate]);

  const totalSlots = monthSlots.length;

  const availableCount = monthSlots.filter(
    (slot) => slot.status === "available",
  ).length;

  const bookedCount = monthSlots.filter(
    (slot) => slot.status === "booked",
  ).length;

  const handleToday = () => {
    setMonthOffset(0);
    setSelectedDate(today);
  };

  const handleMonthChange = (direction: number) => {
    const nextOffset = monthOffset + direction;
    const nextDays = getCalendarDays(nextOffset);
    const firstDay = nextDays.find((day) => day.isCurrentMonth);

    setMonthOffset(nextOffset);

    if (firstDay) {
      setSelectedDate(firstDay.date);
    }
  };

  const handleDelete = async () => {
    if (!slotToDelete) return;

    const slotId = slotToDelete._id || slotToDelete.id;

    if (!slotId) {
      toast.error("Slot ID not found.");
      return;
    }

    setDeletingSlotId(slotId);

    try {
      const result = await deleteDoctorSlot(slotId);

      if (!result.success) {
        toast.error(result.message || "Failed to delete slot.");
        return;
      }

      toast.success("Slot deleted successfully!", {
        description: "Your consultation slot has been removed.",
      });

      setSlotToDelete(null);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setDeletingSlotId(null);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
      {/* Header */}
      <div className="border-b border-border bg-gradient-to-r from-[#3978ed]/[0.06] via-background to-background px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-[#3978ed]/10 text-[#3978ed]">
              <CalendarRange size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-foreground sm:text-lg">
                Consultation Calendar
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Manage and track your monthly availability
              </p>
            </div>
          </div>

          {/* Month Navigation */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleMonthChange(-1)}
              aria-label="Previous month"
              className="flex size-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:border-[#3978ed]/40 hover:bg-[#3978ed]/5 hover:text-[#3978ed]"
            >
              <ChevronLeft size={17} />
            </button>

            <div className="min-w-[125px] text-center">
              <h3 className="text-sm font-bold text-foreground">
                {getMonthLabel(monthOffset)}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => handleMonthChange(1)}
              aria-label="Next month"
              className="flex size-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:border-[#3978ed]/40 hover:bg-[#3978ed]/5 hover:text-[#3978ed]"
            >
              <ChevronRight size={17} />
            </button>

            <button
              type="button"
              onClick={handleToday}
              className="ml-1 rounded-lg bg-[#3978ed] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2864d5]"
            >
              Today
            </button>
          </div>
        </div>

        {/* Monthly Summary */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="flex items-center justify-between rounded-xl border border-border bg-background px-3 py-3">
            <div>
              <p className="text-[10px] font-medium text-muted-foreground sm:text-xs">
                Total Slots
              </p>
              <p className="mt-1 text-xl font-bold text-foreground">
                {totalSlots}
              </p>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-[#3978ed]/10 text-[#3978ed]">
              <CalendarDays size={18} />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-emerald-200/70 bg-emerald-50/50 px-3 py-3">
            <div>
              <p className="text-[10px] font-medium text-emerald-700 sm:text-xs">
                Available
              </p>
              <p className="mt-1 text-xl font-bold text-emerald-700">
                {availableCount}
              </p>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
              <CheckCircle2 size={18} />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-amber-200/70 bg-amber-50/50 px-3 py-3">
            <div>
              <p className="text-[10px] font-medium text-amber-700 sm:text-xs">
                Booked
              </p>
              <p className="mt-1 text-xl font-bold text-amber-700">
                {bookedCount}
              </p>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
              <Clock3 size={18} />
            </div>
          </div>
        </div>
      </div>

      {/* Calendar */}
      <div className="p-3 sm:p-5">
        {/* Legend */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-foreground">
              Monthly Schedule
            </h3>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Select a date to view its consultation slots
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className="size-2 rounded-full bg-emerald-500" />
              Available
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className="size-2 rounded-full bg-amber-500" />
              Booked
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className="size-2 rounded-full bg-red-500" />
              Cancelled
            </span>
          </div>
        </div>

        {/* Weekdays */}
        <div className="grid grid-cols-7 overflow-hidden rounded-t-xl border border-border bg-muted/40">
          {WEEK_DAYS.map((day) => (
            <div
              key={day}
              className="py-3 text-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground sm:py-3.5 sm:text-xs"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Date Grid */}
        <div className="grid grid-cols-7 overflow-hidden rounded-b-xl border-b border-l border-border">
          {calendarDays.map((day) => {
            const daySlots = slotsByDate.get(day.date) || [];

            const available = daySlots.filter(
              (slot) => slot.status === "available",
            ).length;

            const booked = daySlots.filter(
              (slot) => slot.status === "booked",
            ).length;

            const cancelled = daySlots.filter(
              (slot) => slot.status === "cancelled",
            ).length;

            const hasSlots = daySlots.length > 0;
            const isToday = day.date === today;
            const isSelected = day.date === selectedDate;

            return (
              <button
                key={day.date}
                type="button"
                disabled={!day.isCurrentMonth}
                onClick={() => setSelectedDate(day.date)}
                aria-label={`${formatFullDate(day.date)}, ${
                  daySlots.length
                } slots`}
                aria-pressed={isSelected}
                className={`group flex min-h-[82px] flex-col items-center gap-2 border-r border-t border-border p-1.5 transition sm:min-h-[105px] sm:gap-2.5 sm:p-2 ${
                  !day.isCurrentMonth
                    ? "cursor-default bg-muted/20 opacity-25"
                    : "cursor-pointer bg-background hover:bg-[#3978ed]/[0.04]"
                } ${
                  isSelected && day.isCurrentMonth
                    ? "relative z-10 bg-[#3978ed]/[0.07] shadow-[inset_0_0_0_2px_#3978ed]"
                    : ""
                }`}
              >
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition sm:size-8 sm:text-sm ${
                    isToday
                      ? "bg-[#3978ed] text-white shadow-sm"
                      : isSelected
                        ? "bg-[#3978ed]/15 text-[#3978ed]"
                        : "text-foreground group-hover:bg-muted"
                  }`}
                >
                  {day.day}
                </span>

                {day.isCurrentMonth && (
                  <>
                    {hasSlots ? (
                      <span className="rounded-md border border-[#3978ed]/15 bg-[#3978ed]/10 px-1.5 py-1 text-[9px] font-bold leading-none text-[#3978ed] sm:px-2 sm:text-[10px]">
                        {daySlots.length} Slot
                        {daySlots.length > 1 ? "s" : ""}
                      </span>
                    ) : (
                      <span className="rounded-md border border-dashed border-border bg-muted/40 px-1.5 py-1 text-[8px] font-medium leading-none text-muted-foreground sm:px-2 sm:text-[9px]">
                        No Slots
                      </span>
                    )}

                    <div className="flex min-h-2 items-center gap-1">
                      {available > 0 && (
                        <span className="size-1.5 rounded-full bg-emerald-500 sm:size-2" />
                      )}
                      {booked > 0 && (
                        <span className="size-1.5 rounded-full bg-amber-500 sm:size-2" />
                      )}
                      {cancelled > 0 && (
                        <span className="size-1.5 rounded-full bg-red-500 sm:size-2" />
                      )}
                    </div>
                  </>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Date Details */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-muted/20">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-xl bg-[#3978ed]/10 text-[#3978ed]">
                <CalendarCheck size={19} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-foreground">
                  {formatFullDate(selectedDate)}
                </h3>
                <p className="mt-0.5 text-[10px] text-muted-foreground sm:text-xs">
                  Daily consultation schedule
                </p>
              </div>
            </div>

            <span className="rounded-lg border border-[#3978ed]/15 bg-[#3978ed]/10 px-3 py-1.5 text-[10px] font-bold text-[#3978ed]">
              {selectedSlots.length}{" "}
              {selectedSlots.length === 1 ? "Slot" : "Slots"}
            </span>
          </div>

          {selectedSlots.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-3">
              {selectedSlots.map((slot, index) => (
                <div
                  key={
                    slot._id ||
                    slot.id ||
                    `${slot.date}-${slot.startTime}-${index}`
                  }
                  className="group rounded-xl border border-border bg-background p-3.5 transition duration-200 hover:border-[#3978ed]/40 hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`rounded-lg p-2 ${
                          slot.mode === "online"
                            ? "bg-blue-50 text-blue-600"
                            : "bg-emerald-50 text-emerald-600"
                        }`}
                      >
                        {slot.mode === "online" ? (
                          <Video size={15} />
                        ) : (
                          <MapPin size={15} />
                        )}
                      </div>

                      <span className="text-xs font-bold text-foreground">
                        {slot.mode === "online" ? "Online" : "In-Person"}
                      </span>
                    </div>

                    <span
                      className={`rounded-full border px-2 py-1 text-[9px] font-semibold capitalize ${getStatusStyle(
                        slot.status,
                      )}`}
                    >
                      {slot.status}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <Clock3 size={15} className="text-[#3978ed]" />
                    <p className="text-xs font-bold text-foreground">
                      {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                    <span className="text-[10px] text-muted-foreground">
                      Consultation Fee
                    </span>
                    <span className="text-sm font-bold text-[#3978ed]">
                      ৳{slot.fee}
                    </span>
                  </div>

                  {/* Edit & Delete Actions */}
                  {slot.status === "available" && (
                    <div className="mt-3 flex items-center justify-between border-t border-dashed border-border pt-3">
                      <span className="text-[10px] font-medium text-muted-foreground">
                        Manage Slot
                      </span>

                      <div className="flex items-center gap-2">
                        <SlotFormDialog
                          slot={slot}
                          trigger={
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 gap-1.5 rounded-lg border-[#3978ed]/20 px-2.5 text-[10px] font-semibold text-[#3978ed] transition hover:border-[#3978ed] hover:bg-[#3978ed]/[0.07] hover:text-[#3978ed]"
                            >
                              <Pencil size={12} />
                              Edit
                            </Button>
                          }
                        />

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSlotToDelete(slot)}
                          className="h-8 gap-1.5 rounded-lg border-red-200 px-2.5 text-[10px] font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 size={12} />
                          Delete
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center px-4 py-10 text-center sm:py-12">
              <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <CircleDashed size={25} />
              </div>

              <h4 className="mt-3 text-sm font-bold text-foreground">
                No Slots Available
              </h4>

              <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                There are no consultation slots scheduled for this date.
                Choose another date or create a new slot to make your
                availability visible.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog
        open={Boolean(slotToDelete)}
        onOpenChange={(open) => {
          if (!open && !deletingSlotId) {
            setSlotToDelete(null);
          }
        }}
      >
        <AlertDialogContent className="max-w-[400px] rounded-2xl p-5">
          <AlertDialogHeader>
            <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={20} />
            </div>

            <AlertDialogTitle className="text-base font-bold">
              Delete Consultation Slot?
            </AlertDialogTitle>

            <AlertDialogDescription className="text-xs leading-5">
              Are you sure you want to delete this consultation slot?

              {slotToDelete && (
                <span className="mt-2 block rounded-lg border border-border bg-muted/40 p-3 text-xs font-medium text-foreground">
                  {formatFullDate(slotToDelete.date)}
                  <span className="mt-1 block text-muted-foreground">
                    {formatTime(slotToDelete.startTime)} -{" "}
                    {formatTime(slotToDelete.endTime)}
                  </span>
                </span>
              )}

              <span className="mt-2 block text-red-600">
                This action cannot be undone.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="mt-2 gap-2 sm:gap-2">
            <AlertDialogCancel
              disabled={Boolean(deletingSlotId)}
              className="h-9 rounded-lg text-xs font-semibold"
            >
              Cancel
            </AlertDialogCancel>

            <Button
              type="button"
              disabled={Boolean(deletingSlotId)}
              onClick={handleDelete}
              className="h-9 gap-1.5 rounded-lg bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-700"
            >
              {deletingSlotId ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 size={14} />
                  Delete Slot
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
