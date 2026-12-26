import type {
  AppointmentRecord,
  AppointmentSlot,
  SlotState,
} from "@/types/appointments";

// Slot date/time values are stored as Bangladesh local time (UTC+6).
const DHAKA_OFFSET = "+06:00";

export const currencySymbol = "৳";

// Reads the wall clock. Kept in a helper so components only read time from
// effects, event handlers or server data boundaries, never during render.
export const getCurrentTimestamp = () => Date.now();

export const formatCurrency = (amount?: number | null) => {
  if (amount === null || amount === undefined || !Number.isFinite(Number(amount))) {
    return "Not listed";
  }

  return `${currencySymbol}${Number(amount).toLocaleString("en-BD")}`;
};

export const formatDoctorName = (name?: string | null) => {
  const trimmed = name?.trim();

  if (!trimmed) return "Doctor";

  return `Dr. ${trimmed.replace(/^dr\.?\s+/i, "")}`;
};

const parseDateOnly = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
};

export const formatSlotDate = (
  date: string,
  options: Intl.DateTimeFormatOptions,
) => {
  const parsed = parseDateOnly(date);

  return parsed
    ? parsed.toLocaleDateString("en-US", options)
    : date;
};

export const formatTime = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);

  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return time;

  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

// Slots are stored in Asia/Dhaka, so convert the appointment start to an
// absolute timestamp before comparing it with the current time.
export const getSlotStartTimestamp = (date: string, startTime: string) =>
  new Date(`${date}T${startTime}:00${DHAKA_OFFSET}`).getTime();

export const getSlotEndTimestamp = (date: string, endTime: string) =>
  new Date(`${date}T${endTime}:00${DHAKA_OFFSET}`).getTime();

export const getSlotState = (
  slot: AppointmentSlot,
  now: number,
): SlotState => {
  if (slot.status === "booked") return "booked";

  const startTime = getSlotStartTimestamp(slot.date, slot.startTime);

  if (!Number.isFinite(startTime) || startTime <= now) {
    return "unavailable";
  }

  if (slot.status === "available") return "available";

  if (slot.status === "reserved") {
    const expiresAt = slot.reservationExpiresAt
      ? new Date(slot.reservationExpiresAt).getTime()
      : 0;

    // An expired reservation is available again for booking.
    if (expiresAt && expiresAt <= now) return "available";
  }

  return "unavailable";
};

export const isSlotInPast = (slot: AppointmentSlot, now: number) => {
  const startTime = getSlotStartTimestamp(slot.date, slot.startTime);

  return !Number.isFinite(startTime) || startTime <= now;
};

export const formatAppointmentDate = (date: string) =>
  formatSlotDate(date, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export const formatShortAppointmentDate = (date: string) =>
  formatSlotDate(date, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const formatPaidAt = (value?: string | Date | null) => {
  if (!value) return null;

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Dhaka",
  }).format(date);
};

export const getBookingReference = (
  appointment: Pick<AppointmentRecord, "_id" | "bookingReference">,
) =>
  appointment.bookingReference ||
  `CS-${appointment._id.slice(-8).toUpperCase()}`;

export const getDoctorLanguages = (
  languages?: string[] | string | null,
) => {
  if (Array.isArray(languages)) {
    return languages
      .map((language) => language.trim())
      .filter(Boolean);
  }

  if (typeof languages === "string") {
    return languages
      .split(",")
      .map((language) => language.trim())
      .filter(Boolean);
  }

  return [];
};

export const getConsultationModeLabel = (mode?: string) =>
  mode === "online" ? "Online consultation" : "In-person consultation";

export const getInitials = (name?: string | null) => {
  const parts = (name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "CS";

  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};
