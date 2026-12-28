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
  showMonthlySummary?: boolean;
  title?: string;
  description?: string;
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
    return "border-amber-200/70 bg-amber-50 text-amber-700";
  }

  if (status === "cancelled") {
    return "border-red-200/70 bg-red-50 text-red-600";
  }

  return "border-emerald-200/70 bg-emerald-50 text-emerald-700";
}

export function SlotsCalendar({
  slots,
  showMonthlySummary = true,
  title = "Consultation Calendar",
  description = "Manage and track your monthly availability",
}: Props) {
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
    <section className="overflow-hidden rounded-2xl border border-[#e2ecec] bg-white shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)]">
      {/* Header */}
      <div className="border-b border-[#eef4f4] bg-gradient-to-r from-[#f6fafa] via-white to-[#eaf3f3]/60 px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#eaf3f3] text-[#2c706e] ring-1 ring-[#2c706e]/10 ring-inset">
              <CalendarRange size={20} />
            </div>

            <div className="min-w-0">
              <h2 className="text-base font-semibold tracking-tight text-[#16303f] sm:text-[17px]">
                {title}
              </h2>
              <p className="mt-0.5 text-xs text-[#6b838e]">
                {description}
              </p>
            </div>
          </div>

          {/* Month Navigation */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleMonthChange(-1)}
              aria-label="Previous month"
              className="flex size-9 items-center justify-center rounded-xl border border-[#e2ecec] bg-white text-[#5c7482] shadow-[0_1px_2px_rgba(22,48,63,0.04)] transition hover:border-[#378a88]/45 hover:bg-[#eaf3f3] hover:text-[#193f5b]"
            >
              <ChevronLeft size={17} />
            </button>

            <div className="min-w-[112px] text-center sm:min-w-[125px]">
              <h3 className="text-sm font-bold text-[#16303f]">
                {getMonthLabel(monthOffset)}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => handleMonthChange(1)}
              aria-label="Next month"
              className="flex size-9 items-center justify-center rounded-xl border border-[#e2ecec] bg-white text-[#5c7482] shadow-[0_1px_2px_rgba(22,48,63,0.04)] transition hover:border-[#378a88]/45 hover:bg-[#eaf3f3] hover:text-[#193f5b]"
            >
              <ChevronRight size={17} />
            </button>

            <button
              type="button"
              onClick={handleToday}
              className="ml-1 rounded-xl bg-[#193f5b] px-3.5 py-2 text-xs font-semibold text-white shadow-[0_10px_20px_-12px_rgba(25,63,91,0.6)] transition hover:bg-[#234f6f]"
            >
              Today
            </button>
          </div>
        </div>

        {/* Monthly Summary */}
        {showMonthlySummary && (
          <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
            <div className="flex flex-col gap-2 rounded-2xl border border-[#e2ecec] bg-white px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-[#6b838e] sm:text-xs">
                  Total Slots
                </p>
                <p className="mt-1 text-lg leading-none font-bold text-[#16303f] tabular-nums sm:text-xl">
                  {totalSlots}
                </p>
              </div>
              <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#eaf3f3] text-[#2c706e] ring-1 ring-[#2c706e]/10 ring-inset sm:size-9">
                <CalendarDays size={17} />
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-emerald-200/70 bg-emerald-50/60 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-emerald-700 sm:text-xs">
                  Available
                </p>
                <p className="mt-1 text-lg leading-none font-bold text-emerald-700 tabular-nums sm:text-xl">
                  {availableCount}
                </p>
              </div>
              <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 sm:size-9">
                <CheckCircle2 size={17} />
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-amber-200/70 bg-amber-50/60 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-amber-700 sm:text-xs">
                  Booked
                </p>
                <p className="mt-1 text-lg leading-none font-bold text-amber-700 tabular-nums sm:text-xl">
                  {bookedCount}
                </p>
              </div>
              <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 sm:size-9">
                <Clock3 size={17} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Calendar */}
      <div className="p-3.5 sm:p-6">
        {/* Legend */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold tracking-tight text-[#16303f]">
              Monthly Schedule
            </h3>
            <p className="mt-0.5 text-xs text-[#6b838e]">
              Select a date to view its consultation slots
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#6b838e]">
              <span className="size-2 rounded-full bg-emerald-500" />
              Available
            </span>
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#6b838e]">
              <span className="size-2 rounded-full bg-amber-500" />
              Booked
            </span>
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#6b838e]">
              <span className="size-2 rounded-full bg-red-500" />
              Cancelled
            </span>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="overflow-hidden rounded-2xl border border-[#e2ecec] bg-white">
          {/* Weekdays */}
          <div className="grid grid-cols-7 border-b border-[#eef4f4] bg-[#f6fafa]">
            {WEEK_DAYS.map((day) => (
              <div
                key={day}
                className="py-2.5 text-center text-[10px] font-bold tracking-wider text-[#647c87] uppercase sm:py-3 sm:text-[11px]"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Date Grid */}
          <div className="grid grid-cols-7 gap-1 p-1 sm:gap-2 sm:p-2">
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
                  className={`group flex min-h-[68px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl border p-1 transition sm:min-h-[94px] sm:gap-2 sm:rounded-2xl sm:p-2 ${
                    !day.isCurrentMonth
                      ? "cursor-default border-transparent bg-transparent opacity-25"
                      : "cursor-pointer border-[#eef4f4] bg-[#fbfdfd] hover:border-[#b9d8d6] hover:bg-white"
                  } ${
                    isSelected && day.isCurrentMonth
                      ? "border-[#378a88] bg-gradient-to-b from-white to-[#eaf3f3] shadow-[0_0_0_1px_#378a88,0_10px_20px_-16px_rgba(25,63,91,0.45)] hover:border-[#378a88] hover:from-white hover:to-[#eaf3f3]"
                      : ""
                  }`}
                >
                  <span
                    className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums transition sm:size-7 sm:text-xs ${
                      isToday
                        ? "bg-[#193f5b] text-white shadow-sm"
                        : isSelected
                          ? "bg-[#eaf3f3] text-[#193f5b]"
                          : "text-[#16303f] group-hover:bg-[#eaf3f3]"
                    }`}
                  >
                    {day.day}
                  </span>

                  {day.isCurrentMonth && (
                    <>
                      {hasSlots ? (
                        <span className="max-w-full truncate rounded-md border border-[#2c706e]/15 bg-[#eaf3f3] px-1 py-0.5 text-[9px] leading-tight font-bold text-[#193f5b] sm:px-1.5 sm:py-1 sm:text-[10px]">
                          {daySlots.length} Slot
                          {daySlots.length > 1 ? "s" : ""}
                        </span>
                      ) : (
                        <span className="max-w-full truncate rounded-md border border-dashed border-[#d5e3e3] bg-white px-0.5 py-0.5 text-[8px] leading-tight font-medium text-[#8aa0aa] sm:px-1.5 sm:py-1 sm:text-[9px]">
                          No Slots
                        </span>
                      )}

                      <div className="flex min-h-1.5 items-center gap-0.5 sm:min-h-2 sm:gap-1">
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
        </div>

        {/* Selected Date Details */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-[#e2ecec] bg-white shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef4f4] bg-gradient-to-r from-[#f6fafa] to-white px-4 py-4 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf3f3] text-[#2c706e] ring-1 ring-[#2c706e]/10 ring-inset">
                <CalendarCheck size={19} />
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-semibold tracking-tight text-[#16303f]">
                  {formatFullDate(selectedDate)}
                </h3>
                <p className="mt-0.5 text-xs text-[#6b838e]">
                  Daily consultation schedule
                </p>
              </div>
            </div>

            <span className="rounded-full border border-[#2c706e]/15 bg-[#eaf3f3] px-3 py-1.5 text-[11px] leading-none font-bold text-[#193f5b]">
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
                  className="group rounded-2xl border border-[#e6efef] bg-gradient-to-br from-white to-[#f8fbfb] p-4 transition duration-300 hover:border-[#b9d8d6] hover:shadow-[0_18px_36px_-24px_rgba(25,63,91,0.4)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`rounded-xl p-2 ring-1 ring-inset ${
                          slot.mode === "online"
                            ? "bg-sky-50 text-sky-700 ring-sky-600/10"
                            : "bg-emerald-50 text-emerald-700 ring-emerald-600/10"
                        }`}
                      >
                        {slot.mode === "online" ? (
                          <Video size={15} />
                        ) : (
                          <MapPin size={15} />
                        )}
                      </div>

                      <span className="text-xs font-semibold text-[#16303f]">
                        {slot.mode === "online" ? "Online" : "In-Person"}
                      </span>
                    </div>

                    <span
                      className={`rounded-full border px-2.5 py-1 text-[11px] leading-none font-semibold capitalize ${getStatusStyle(
                        slot.status,
                      )}`}
                    >
                      {slot.status}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <Clock3 size={15} className="text-[#378a88]" />
                    <p className="text-[13px] font-semibold text-[#16303f] tabular-nums">
                      {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#eef4f4] pt-3">
                    <span className="text-[11px] text-[#6b838e]">
                      Consultation Fee
                    </span>
                    <span className="text-sm font-bold text-[#193f5b] tabular-nums">
                      ৳{slot.fee}
                    </span>
                  </div>

                  {/* Edit & Delete Actions */}
                  {slot.status === "available" && (
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-[#e2ecec] pt-3">
                      <span className="text-[11px] font-medium text-[#6b838e]">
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
                              className="h-8 gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold"
                            >
                              <Pencil size={12} />
                              Edit
                            </Button>
                          }
                        />

                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => setSlotToDelete(slot)}
                          className="h-8 gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold"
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
              <div className="flex size-14 items-center justify-center rounded-2xl bg-[#eaf3f3] text-[#2c706e] ring-1 ring-[#2c706e]/10 ring-inset">
                <CircleDashed size={25} />
              </div>

              <h4 className="mt-4 text-sm font-semibold text-[#16303f]">
                No Slots Available
              </h4>

              <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-[#647c87]">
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
        <AlertDialogContent className="max-w-[400px] p-5 sm:p-6">
          <AlertDialogHeader>
            <div className="mb-2 flex size-11 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-600/10">
              <Trash2 size={20} />
            </div>

            <AlertDialogTitle className="text-base font-bold">
              Delete Consultation Slot?
            </AlertDialogTitle>

            <AlertDialogDescription className="text-[13px] leading-relaxed">
              Are you sure you want to delete this consultation slot?

              {slotToDelete && (
                <span className="mt-2 block rounded-xl border border-[#e2ecec] bg-[#f6fafa] p-3 text-xs font-medium text-[#16303f]">
                  {formatFullDate(slotToDelete.date)}
                  <span className="mt-1 block text-[#6b838e]">
                    {formatTime(slotToDelete.startTime)} -{" "}
                    {formatTime(slotToDelete.endTime)}
                  </span>
                </span>
              )}

              <span className="mt-2 block font-medium text-red-600">
                This action cannot be undone.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="mt-2 gap-2 sm:gap-2">
            <AlertDialogCancel
              disabled={Boolean(deletingSlotId)}
              className="h-10 rounded-xl text-[13px] font-semibold"
            >
              Cancel
            </AlertDialogCancel>

            <Button
              type="button"
              variant="destructive"
              disabled={Boolean(deletingSlotId)}
              onClick={handleDelete}
              className="h-10 gap-1.5 rounded-xl px-4 text-[13px] font-semibold"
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
