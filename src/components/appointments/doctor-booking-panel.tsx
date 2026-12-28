"use client";

import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Ban,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleCheck,
  CircleSlash,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  FileText,
  Loader2,
  LockKeyhole,
  LogIn,
  MapPin,
  Phone,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  UserRound,
  Video,
} from "lucide-react";

import { createAppointmentCheckout } from "@/lib/actions/dashboard/operator.action";
import {
  formatAppointmentDate,
  formatCurrency,
  formatDoctorName,
  formatSlotDate,
  formatTime,
  getConsultationModeLabel,
  getCurrentTimestamp,
  getSlotState,
} from "@/lib/appointments/format";
import type {
  AppointmentSlot,
  BookingViewer,
  DoctorProfile,
  SlotState,
} from "@/types/appointments";

type DoctorBookingPanelProps = {
  doctor: DoctorProfile;
  slots: AppointmentSlot[];
  slotsFailed: boolean;
  serverNow: number;
  initialSlotId: string | null;
  viewer: BookingViewer;
};

type FieldErrors = {
  patientName?: string;
  phone?: string;
  description?: string;
  medicalHistory?: string;
};

type TouchedFields = Partial<Record<keyof FieldErrors, boolean>>;

type SlotEntry = {
  slot: AppointmentSlot;
  state: SlotState;
};

type SlotDay = {
  date: string;
  entries: SlotEntry[];
  availableCount: number;
};

const PHONE_PATTERN = /^[+\d][\d\s\-()]*$/;

const FIELD_IDS: Record<keyof FieldErrors, string> = {
  patientName: "booking-patient-name",
  phone: "booking-patient-phone",
  description: "booking-symptoms",
  medicalHistory: "booking-medical-history",
};

const SLOT_STATE_META: Record<
  SlotState,
  {
    label: string;
    icon: typeof CircleCheck;
    dot: string;
    card: string;
  }
> = {
  available: {
    label: "Available",
    icon: CircleCheck,
    dot: "bg-[#5B45D6]",
    card: "border-[#1F1A3D]/12 bg-white text-[#1F1A3D] hover:border-[#5B45D6] hover:bg-[#F4F2FF]",
  },
  booked: {
    label: "Booked",
    icon: CircleSlash,
    dot: "bg-red-500",
    card: "cursor-not-allowed border-red-200 bg-red-50/60 text-slate-500",
  },
  unavailable: {
    label: "Unavailable",
    icon: Ban,
    dot: "bg-slate-400",
    card: "cursor-not-allowed border-dashed border-slate-300 bg-slate-100/70 text-slate-500",
  },
};

function validateBookingFields(values: {
  patientName: string;
  phone: string;
  description: string;
  medicalHistory: string;
}): FieldErrors {
  const errors: FieldErrors = {};

  const patientName = values.patientName.trim();

  if (!patientName) {
    errors.patientName = "Patient name is required.";
  } else if (patientName.length > 100) {
    errors.patientName = "Patient name must be 100 characters or fewer.";
  }

  const phone = values.phone.trim();
  const phoneDigits = phone.replace(/\D/g, "");

  if (!phone) {
    errors.phone = "Patient phone number is required.";
  } else if (
    phone.length > 20 ||
    !PHONE_PATTERN.test(phone) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15
  ) {
    errors.phone =
      "Enter a valid phone number with 7–15 digits (e.g. +880 1XXX-XXXXXX).";
  }

  const description = values.description.trim();

  if (!description) {
    errors.description = "Please describe your symptoms or reason for visit.";
  } else if (description.length > 2000) {
    errors.description =
      "Symptoms / reason for visit must be 2,000 characters or fewer.";
  }

  if (values.medicalHistory.trim().length > 1000) {
    errors.medicalHistory = "Medical history must be 1,000 characters or fewer.";
  }

  return errors;
}

const inputClassName = (invalid: boolean) =>
  `w-full rounded-xl border bg-white px-3 py-2 text-base text-[#1F1A3D] transition placeholder:text-[#9491A8] focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 sm:text-sm ${
    invalid
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-[#1F1A3D]/15 focus:border-[#5B45D6] focus:ring-[#5B45D6]/15"
  }`;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B45D6] focus-visible:ring-offset-2";

const labelClassName = "block text-xs font-bold text-[#1F1A3D]";

const primaryButton = `inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#FF7A59] px-4 py-2 text-sm font-bold text-[#1F1A3D] transition hover:bg-[#FF8F73] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 ${focusRing}`;

const backButton = `inline-flex min-h-11 items-center justify-center gap-1 rounded-xl border border-[#1F1A3D]/15 px-4 text-sm font-bold hover:border-[#5B45D6] disabled:opacity-50 ${focusRing}`;

export default function DoctorBookingPanel({
  doctor,
  slots,
  slotsFailed,
  serverNow,
  initialSlotId,
  viewer,
}: DoctorBookingPanelProps) {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();

  // Track the clock on the client so past slots and expired holds are
  // reflected without needing a page reload.
  const [clientNow, setClientNow] = useState(serverNow);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(
    initialSlotId,
  );

  const [patientName, setPatientName] = useState(viewer.defaultName);
  const [phone, setPhone] = useState(viewer.defaultPhone);
  const [symptoms, setSymptoms] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [touched, setTouched] = useState<TouchedFields>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [step, setStep] = useState(1);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const dateStripRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  const effectiveNow = Math.max(clientNow, serverNow);

  // Advance the clock periodically so expired reservations and past slots
  // update while the page stays open.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setClientNow(getCurrentTimestamp());
    }, 30_000);

    return () => window.clearInterval(timer);
  }, []);

  const slotEntries = useMemo<SlotEntry[]>(
    () =>
      slots
        .map((slot) => ({
          slot,
          state: getSlotState(slot, effectiveNow),
        }))
        .sort((a, b) =>
          `${a.slot.date} ${a.slot.startTime}`.localeCompare(
            `${b.slot.date} ${b.slot.startTime}`,
          ),
        ),
    [slots, effectiveNow],
  );

  const slotDays = useMemo<SlotDay[]>(() => {
    const grouped = new Map<string, SlotEntry[]>();

    for (const entry of slotEntries) {
      const dayEntries = grouped.get(entry.slot.date) ?? [];
      dayEntries.push(entry);
      grouped.set(entry.slot.date, dayEntries);
    }

    return Array.from(grouped.entries()).map(([date, entries]) => ({
      date,
      entries,
      availableCount: entries.filter((entry) => entry.state === "available")
        .length,
    }));
  }, [slotEntries]);

  const counts = useMemo(
    () => ({
      available: slotEntries.filter((entry) => entry.state === "available")
        .length,
      booked: slotEntries.filter((entry) => entry.state === "booked").length,
      unavailable: slotEntries.filter((entry) => entry.state === "unavailable")
        .length,
    }),
    [slotEntries],
  );

  // Show the day the person picked; otherwise the day of the pre-selected slot
  // (e.g. from ?slot=), otherwise the first day that still has an open time.
  const activeDay =
    slotDays.find((day) => day.date === pickedDate) ??
    slotDays.find((day) =>
      day.entries.some((entry) => entry.slot._id === selectedSlotId),
    ) ??
    slotDays.find((day) => day.availableCount > 0) ??
    slotDays[0];
  const activeDate = activeDay?.date;

  // Keep the active date visible in the date strip without moving the page.
  useEffect(() => {
    const strip = dateStripRef.current;
    const chip = strip?.querySelector<HTMLElement>('[data-active="true"]');
    if (!strip || !chip) return;

    const stripRect = strip.getBoundingClientRect();
    const chipRect = chip.getBoundingClientRect();

    if (chipRect.left < stripRect.left || chipRect.right > stripRect.right) {
      strip.scrollLeft += chipRect.left - stripRect.left - 4;
    }
  }, [activeDate]);

  const selectedSlot =
    slotEntries.find(
      (entry) =>
        entry.slot._id === selectedSlotId && entry.state === "available",
    )?.slot ?? null;

  const fieldErrors = validateBookingFields({
    patientName,
    phone,
    description: symptoms,
    medicalHistory,
  });

  const visibleErrors: FieldErrors = {
    patientName:
      touched.patientName || submitAttempted ? fieldErrors.patientName : undefined,
    phone: touched.phone || submitAttempted ? fieldErrors.phone : undefined,
    description:
      touched.description || submitAttempted
        ? fieldErrors.description
        : undefined,
    medicalHistory:
      touched.medicalHistory || submitAttempted
        ? fieldErrors.medicalHistory
        : undefined,
  };

  const selectedSlotUnavailable =
    selectedSlotId !== null &&
    selectedSlot === null &&
    !slotsFailed &&
    slotEntries.length > 0;

  const doctorName = formatDoctorName(doctor.user?.name);

  const refreshSlots = () => {
    startRefresh(() => {
      router.refresh();
    });
  };

  const handleSelectSlot = (slotId: string) => {
    if (submittingRef.current) return;

    setSelectedSlotId(slotId);
    setPickedDate(null);
    setStep(1);
    setError(null);
  };

  const markTouched = (field: keyof FieldErrors) => {
    setTouched((previous) => ({ ...previous, [field]: true }));
  };

  const handleFieldChange =
    (setter: (value: string) => void) =>
    (
      event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      setter(event.target.value);
      if (error) setError(null);
    };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submittingRef.current) return;

    setSubmitAttempted(true);
    setError(null);

    const liveNow = getCurrentTimestamp();

    if (
      !selectedSlot ||
      getSlotState(selectedSlot, liveNow) !== "available"
    ) {
      setError(
        "The selected slot is no longer available. Please choose another available slot.",
      );
      router.refresh();
      return;
    }

    if (!viewer.isAuthenticated) {
      setError("Please sign in with a patient account to continue.");
      return;
    }

    if (!viewer.isPatient) {
      setError("Only patient accounts can book appointments.");
      return;
    }

    const liveErrors = validateBookingFields({
      patientName,
      phone,
      description: symptoms,
      medicalHistory,
    });

    const firstInvalidField = (
      Object.keys(FIELD_IDS) as Array<keyof FieldErrors>
    ).find((field) => liveErrors[field]);

    if (firstInvalidField) {
      setError("Please fix the highlighted fields before continuing.");
      setStep(2);
      // Wait until the details step is visible before focusing the field.
      window.requestAnimationFrame(() =>
        document.getElementById(FIELD_IDS[firstInvalidField])?.focus(),
      );
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const result = await createAppointmentCheckout({
        slotId: selectedSlot._id,
        patientName: patientName.trim(),
        phone: phone.trim(),
        description: symptoms.trim(),
        medicalHistory: medicalHistory.trim(),
      });

      if (!result.success || !result.checkoutUrl) {
        setError(
          result.message ||
            "We couldn't start secure payment right now. Please try again.",
        );
        setSubmitting(false);
        submittingRef.current = false;
        router.refresh();
        return;
      }

      // Keep the button locked while the browser navigates to Stripe so a
      // double click can never create a second booking.
      window.location.assign(result.checkoutUrl);
    } catch (submitError) {
      console.error("Booking submission error:", submitError);
      setError(
        "We couldn't start secure payment right now. Please try again.",
      );
      setSubmitting(false);
      submittingRef.current = false;
    }
  };

  const canEnterDetails = viewer.isAuthenticated && viewer.isPatient;

  // Without a valid slot the person is always brought back to step 1.
  const shownStep = submitting ? 3 : selectedSlot ? step : 1;

  const goToStep = (next: number) => {
    setStep(next);
    setError(null);
    const section = sectionRef.current;
    // Keep focus inside the form when the clicked button's step is hidden.
    section?.focus({ preventScroll: true });
    if (section && section.getBoundingClientRect().top < 0) {
      section.scrollIntoView({ block: "start" });
    }
  };

  const continueFromDetails = () => {
    if (canEnterDetails) {
      const firstInvalidField = (
        Object.keys(FIELD_IDS) as Array<keyof FieldErrors>
      ).find((field) => fieldErrors[field]);

      if (firstInvalidField) {
        setSubmitAttempted(true);
        setError("Please fix the highlighted fields before continuing.");
        document.getElementById(FIELD_IDS[firstInvalidField])?.focus();
        return;
      }
    }

    goToStep(3);
  };

  const rail = [
    {
      label: "Time",
      value: selectedSlot
        ? `${formatSlotDate(selectedSlot.date, { weekday: "short", day: "numeric", month: "short" })}, ${formatTime(selectedSlot.startTime)}`
        : "Not selected",
    },
    {
      label: "Details",
      value: canEnterDetails ? patientName.trim() || "Patient info" : "Patient info",
    },
    {
      label: "Payment",
      value: selectedSlot ? formatCurrency(selectedSlot.fee) : "Stripe checkout",
    },
  ];

  const dayIndex = activeDay ? slotDays.indexOf(activeDay) : -1;
  const nextOpenDay = slotDays.find(
    (day) => day.date !== activeDate && day.availableCount > 0,
  );
  const firstOpenTime = activeDay?.entries.find(
    (entry) => entry.state === "available",
  )?.slot.startTime;
  const shortDate = (date: string) =>
    formatSlotDate(date, { weekday: "short", day: "numeric", month: "short" });

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-labelledby="booking-heading"
      className="grid scroll-mt-24 overflow-hidden rounded-[1.75rem] border border-[#1F1A3D]/10 bg-white text-[#1F1A3D] shadow-[0_30px_70px_-50px_rgba(31,26,61,0.7)] focus:outline-none md:grid-cols-[240px_minmax(0,1fr)]"
    >
      {/* Side rail: progress and what has been chosen so far */}
      <div className="bg-[#1F1A3D] p-4 text-white md:p-6">
        <h2 id="booking-heading" className="text-base font-extrabold tracking-tight md:text-lg">
          Book an appointment
        </h2>

        <ol aria-label="Booking progress" className="mt-3 grid grid-cols-3 gap-2 md:mt-6 md:block">
          {rail.map((item, index) => {
            const done = shownStep > index + 1;
            const current = shownStep === index + 1;

            return (
              <li
                key={item.label}
                aria-current={current ? "step" : undefined}
                className="relative flex min-w-0 flex-col items-center gap-1.5 text-center md:flex-row md:items-start md:gap-3 md:pb-7 md:text-left md:last:pb-0"
              >
                {index < rail.length - 1 && (
                  <span aria-hidden="true" className={`absolute top-8 bottom-0 left-4 hidden w-px md:block ${done ? "bg-[#FF7A59]" : "bg-white/20"}`} />
                )}
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                    current
                      ? "bg-[#FF7A59] text-[#1F1A3D] ring-4 ring-[#FF7A59]/25"
                      : done
                        ? "bg-white text-[#1F1A3D]"
                        : "border border-white/30 text-white/70"
                  }`}
                >
                  {done ? <Check size={15} aria-hidden="true" /> : index + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold">
                    {item.label}
                    {done && <span className="sr-only"> completed</span>}
                  </span>
                  <span className="hidden text-[11px] break-words text-white/60 md:block">
                    {item.value}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <form onSubmit={handleSubmit} noValidate className="min-w-0 p-4 sm:p-6">
        {error && (
          <div role="alert" className="mb-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs leading-5 font-medium text-red-700">
            <AlertCircle size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: date swiper and times */}
        <div hidden={shownStep !== 1}>
          {slotsFailed ? (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center">
              <h3 className="text-sm font-bold">Unable to load appointment slots</h3>
              <p className="mt-1 text-xs text-[#6B6880]">
                We couldn&apos;t fetch this doctor&apos;s availability. Please try again.
              </p>
              <button type="button" onClick={refreshSlots} disabled={isRefreshing} className={`${backButton} mt-3 bg-white`}>
                <RefreshCw size={14} aria-hidden="true" className={isRefreshing ? "animate-spin" : undefined} />
                {isRefreshing ? "Reloading…" : "Try Again"}
              </button>
            </div>
          ) : !activeDay ? (
            <div className="rounded-2xl border border-dashed border-[#5B45D6]/40 px-4 py-8 text-center">
              <CalendarDays size={24} aria-hidden="true" className="mx-auto text-[#5B45D6]" />
              <h3 className="mt-2 text-sm font-bold">No appointment slots yet</h3>
              <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-[#6B6880]">
                This doctor hasn&apos;t published any consultation slots. Please check
                back soon or explore other specialists.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {counts.available === 0 && (
                <Notice>
                  No open slots right now. All listed times are booked or no longer
                  available.
                </Notice>
              )}
              {selectedSlotUnavailable && (
                <Notice live>
                  The slot you selected is no longer available. Please choose
                  another available time.
                </Notice>
              )}

              {/* Swipeable dates */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous date"
                  disabled={dayIndex <= 0}
                  onClick={() => setPickedDate(slotDays[dayIndex - 1].date)}
                  className={`hidden size-9 shrink-0 items-center justify-center rounded-full border border-[#1F1A3D]/15 hover:border-[#5B45D6] disabled:opacity-30 sm:flex ${focusRing}`}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>

                <div
                  ref={dateStripRef}
                  role="group"
                  aria-label="Appointment dates. Swipe to see more."
                  className="flex min-w-0 flex-1 snap-x snap-mandatory gap-2 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {slotDays.map((day) => {
                    const active = day.date === activeDay.date;
                    const open = day.availableCount > 0;

                    return (
                      <button
                        key={day.date}
                        type="button"
                        data-active={active}
                        aria-pressed={active}
                        aria-label={`${shortDate(day.date)}, ${day.availableCount} open slots`}
                        onClick={() => setPickedDate(day.date)}
                        className={`flex shrink-0 snap-start items-center gap-2.5 rounded-full border py-1.5 pr-4 pl-1.5 text-left transition ${focusRing} ${
                          active
                            ? "border-[#1F1A3D] bg-[#1F1A3D] text-white"
                            : "border-[#1F1A3D]/12 hover:border-[#5B45D6]"
                        }`}
                      >
                        <span
                          className={`flex size-10 items-center justify-center rounded-full text-base font-extrabold ${
                            active
                              ? "bg-[#FF7A59] text-[#1F1A3D]"
                              : open
                                ? "bg-[#EDEAFF] text-[#5B45D6]"
                                : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {formatSlotDate(day.date, { day: "numeric" })}
                        </span>
                        <span className="whitespace-nowrap">
                          <span className="block text-xs font-bold">
                            {formatSlotDate(day.date, { weekday: "short" })},{" "}
                            {formatSlotDate(day.date, { month: "short" })}
                          </span>
                          <span className={`block text-[10px] font-semibold ${active ? "text-white/70" : "text-[#6B6880]"}`}>
                            {open ? `${day.availableCount} open` : "Full"}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  aria-label="Next date"
                  disabled={dayIndex >= slotDays.length - 1}
                  onClick={() => setPickedDate(slotDays[dayIndex + 1].date)}
                  className={`hidden size-9 shrink-0 items-center justify-center rounded-full border border-[#1F1A3D]/15 hover:border-[#5B45D6] disabled:opacity-30 sm:flex ${focusRing}`}
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>

              {/* Message about the chosen day */}
              <div role="status" className="flex items-start gap-2">
                <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#1F1A3D] text-white">
                  <MessageCircle size={15} />
                </span>
                <div className="rounded-2xl rounded-tl-sm border border-[#FF7A59]/30 bg-[#FFF1EC] px-3 py-2 text-xs leading-5">
                  {firstOpenTime ? (
                    <>
                      <strong>{shortDate(activeDay.date)}</strong> has{" "}
                      {activeDay.availableCount} open{" "}
                      {activeDay.availableCount === 1 ? "slot" : "slots"}, starting at{" "}
                      <strong>{formatTime(firstOpenTime)}</strong>. Pick a time below.
                    </>
                  ) : (
                    <>
                      No open time on <strong>{shortDate(activeDay.date)}</strong>.
                      {nextOpenDay && (
                        <button
                          type="button"
                          onClick={() => setPickedDate(nextOpenDay.date)}
                          className={`ml-1 rounded font-bold text-[#5B45D6] underline ${focusRing}`}
                        >
                          See {shortDate(nextOpenDay.date)}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div role="group" aria-label="Appointment times" className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                {activeDay.entries.map((entry) => (
                  <SlotOption
                    key={entry.slot._id}
                    entry={entry}
                    selected={selectedSlotId === entry.slot._id}
                    locked={submitting}
                    onSelect={handleSelectSlot}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#6B6880]">
                <ul className="flex flex-wrap gap-x-3">
                  {(["available", "booked", "unavailable"] as const).map((state) => (
                    <li key={state} className="inline-flex items-center gap-1">
                      <span aria-hidden="true" className={`size-2 rounded-full ${SLOT_STATE_META[state].dot}`} />
                      {SLOT_STATE_META[state].label} {counts[state]}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={refreshSlots}
                  disabled={isRefreshing || submitting}
                  className={`inline-flex min-h-8 items-center gap-1 rounded-lg px-2 font-bold text-[#5B45D6] disabled:opacity-60 ${focusRing}`}
                >
                  <RefreshCw size={12} aria-hidden="true" className={isRefreshing ? "animate-spin" : undefined} />
                  {isRefreshing ? "Refreshing…" : "Refresh"}
                </button>
              </div>

              <button
                type="button"
                disabled={!selectedSlot}
                onClick={() => goToStep(2)}
                className={`${primaryButton} w-full`}
              >
                {selectedSlot
                  ? `Continue with ${formatTime(selectedSlot.startTime)}`
                  : "Select a time to continue"}
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* STEP 2: patient details */}
        <div hidden={shownStep !== 2} className="space-y-3">
          {!viewer.isAuthenticated ? (
            <div className="rounded-2xl bg-[#F4F2FF] p-4">
              <h3 className="text-sm font-bold">Sign in to book</h3>
              <p className="mt-1 text-xs leading-5 text-[#6B6880]">
                You can browse available slots without an account. Sign in with a
                patient account to enter your details and continue to secure payment.
              </p>
              <Link href="/login" className={`mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#5B45D6] px-4 text-xs font-bold text-white ${focusRing}`}>
                <LogIn size={14} aria-hidden="true" />
                Sign In
              </Link>
            </div>
          ) : !viewer.isPatient ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <ShieldAlert size={18} aria-hidden="true" className="shrink-0 text-amber-700" />
              <div>
                <h3 className="text-sm font-bold">Only patient accounts can book appointments</h3>
                <p className="mt-1 text-xs leading-5 text-amber-800">
                  You&apos;re signed in with a staff account. Switch to a patient
                  account to reserve and pay for a consultation.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="min-w-0">
                  <label htmlFor={FIELD_IDS.patientName} className={`mb-1 ${labelClassName}`}>
                    Patient Name <span aria-hidden="true" className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <UserRound size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#6B6880]" />
                    <input
                      id={FIELD_IDS.patientName}
                      name="patientName"
                      type="text"
                      value={patientName}
                      onChange={handleFieldChange(setPatientName)}
                      onBlur={() => markTouched("patientName")}
                      placeholder="Full name of the patient"
                      autoComplete="name"
                      maxLength={100}
                      required
                      disabled={submitting}
                      aria-invalid={Boolean(visibleErrors.patientName)}
                      aria-describedby={visibleErrors.patientName ? `${FIELD_IDS.patientName}-error` : undefined}
                      className={`${inputClassName(Boolean(visibleErrors.patientName))} !pl-9`}
                    />
                  </div>
                  {visibleErrors.patientName && (
                    <FieldError id={`${FIELD_IDS.patientName}-error`} message={visibleErrors.patientName} />
                  )}
                </div>

                <div className="min-w-0">
                  <label htmlFor={FIELD_IDS.phone} className={`mb-1 ${labelClassName}`}>
                    Patient Phone Number <span aria-hidden="true" className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#6B6880]" />
                    <input
                      id={FIELD_IDS.phone}
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      value={phone}
                      onChange={handleFieldChange(setPhone)}
                      onBlur={() => markTouched("phone")}
                      placeholder="+880 1XXX-XXXXXX"
                      autoComplete="tel"
                      maxLength={20}
                      required
                      disabled={submitting}
                      aria-invalid={Boolean(visibleErrors.phone)}
                      aria-describedby={visibleErrors.phone ? `${FIELD_IDS.phone}-error` : undefined}
                      className={`${inputClassName(Boolean(visibleErrors.phone))} !pl-9`}
                    />
                  </div>
                  {visibleErrors.phone && (
                    <FieldError id={`${FIELD_IDS.phone}-error`} message={visibleErrors.phone} />
                  )}
                </div>
              </div>
              <div className="min-w-0">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label htmlFor={FIELD_IDS.description} className={labelClassName}>
                    Primary Symptoms / Reason for Visit{" "}
                    <span aria-hidden="true" className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] tabular-nums text-[#6B6880]">{symptoms.length}/2000</span>
                </div>
                <div className="relative">
                  <FileText size={16} aria-hidden="true" className="pointer-events-none absolute top-3 left-3 text-[#6B6880]" />
                  <textarea
                    id={FIELD_IDS.description}
                    name="description"
                    rows={2}
                    value={symptoms}
                    onChange={handleFieldChange(setSymptoms)}
                    onBlur={() => markTouched("description")}
                    placeholder="Briefly describe your symptoms or why you want to see the doctor"
                    maxLength={2000}
                    required
                    disabled={submitting}
                    aria-invalid={Boolean(visibleErrors.description)}
                    aria-describedby={visibleErrors.description ? `${FIELD_IDS.description}-error` : undefined}
                    className={`${inputClassName(Boolean(visibleErrors.description))} resize-y !pl-9`}
                  />
                </div>
                {visibleErrors.description && (
                  <FieldError id={`${FIELD_IDS.description}-error`} message={visibleErrors.description} />
                )}
              </div>

              <div className="min-w-0">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label htmlFor={FIELD_IDS.medicalHistory} className={labelClassName}>
                    Relevant Medical History{" "}
                    <span className="font-medium text-[#6B6880]">(optional)</span>
                  </label>
                  <span className="text-[11px] tabular-nums text-[#6B6880]">{medicalHistory.length}/1000</span>
                </div>
                <textarea
                  id={FIELD_IDS.medicalHistory}
                  name="medicalHistory"
                  rows={2}
                  value={medicalHistory}
                  onChange={handleFieldChange(setMedicalHistory)}
                  onBlur={() => markTouched("medicalHistory")}
                  placeholder="Current medications, allergies, or relevant medical history"
                  maxLength={1000}
                  disabled={submitting}
                  aria-invalid={Boolean(visibleErrors.medicalHistory)}
                  aria-describedby={visibleErrors.medicalHistory ? `${FIELD_IDS.medicalHistory}-error` : undefined}
                  className={`${inputClassName(Boolean(visibleErrors.medicalHistory))} resize-y`}
                />
                {visibleErrors.medicalHistory && (
                  <FieldError id={`${FIELD_IDS.medicalHistory}-error`} message={visibleErrors.medicalHistory} />
                )}
              </div>
            </>
          )}

          <div className="flex gap-2 pt-1">
            <button type="button" onClick={() => goToStep(1)} className={backButton}>
              <ChevronLeft size={15} aria-hidden="true" />
              Back
            </button>
            <button type="button" onClick={continueFromDetails} className={primaryButton}>
              Review booking
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* STEP 3: review and pay */}
        <div hidden={shownStep !== 3} className="space-y-3">
          <div className="rounded-2xl bg-[#F4F2FF] p-4">
            <dl className="space-y-1.5 text-xs">
              <SummaryRow label="Doctor" value={doctorName} />
              <SummaryRow label="Date" value={selectedSlot ? formatAppointmentDate(selectedSlot.date) : "Select a slot"} />
              <SummaryRow label="Time" value={selectedSlot ? `${formatTime(selectedSlot.startTime)} – ${formatTime(selectedSlot.endTime)}` : "Select a slot"} />
              <SummaryRow label="Mode" value={selectedSlot ? getConsultationModeLabel(selectedSlot.mode) : "Select a slot"} />
              <SummaryRow label="Consultation fee" value={selectedSlot ? formatCurrency(selectedSlot.fee) : "—"} />
              {canEnterDetails && <SummaryRow label="Patient" value={patientName.trim() || "—"} />}
            </dl>
            <p className="mt-3 flex items-baseline justify-between border-t border-dashed border-[#1F1A3D]/20 pt-3">
              <span className="text-sm font-bold">Total payable</span>
              <span className="text-2xl font-extrabold tabular-nums">
                {selectedSlot ? formatCurrency(selectedSlot.fee) : "—"}
              </span>
            </p>
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={() => goToStep(2)} disabled={submitting} className={backButton}>
              <ChevronLeft size={15} aria-hidden="true" />
              Back
            </button>
            {!viewer.isAuthenticated ? (
              <Link href="/login" className={primaryButton}>
                <LockKeyhole size={15} aria-hidden="true" />
                Sign In to Confirm &amp; Pay
              </Link>
            ) : !viewer.isPatient ? (
              <button type="button" disabled className={primaryButton}>
                <LockKeyhole size={15} aria-hidden="true" />
                Patient Account Required
              </button>
            ) : (
              <button
                type="submit"
                disabled={!selectedSlot || submitting}
                aria-disabled={!selectedSlot || submitting}
                className={primaryButton}
              >
                {submitting ? (
                  <Loader2 size={16} aria-hidden="true" className="animate-spin" />
                ) : (
                  <LockKeyhole size={15} aria-hidden="true" />
                )}
                {submitting ? "Redirecting to Secure Checkout…" : "Confirm & Pay Securely"}
              </button>
            )}
          </div>

          <p className="flex items-start gap-2 text-[11px] leading-5 text-[#6B6880]">
            <ShieldCheck size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-[#5B45D6]" />
            You&apos;ll pay on Stripe&apos;s secure checkout. CareSync never stores your
            card details, and your appointment is confirmed only after your payment
            is verified.
          </p>
        </div>
      </form>
    </section>
  );
}

function Notice({ children, live = false }: { children: ReactNode; live?: boolean }) {
  return (
    <div role="status" aria-live={live ? "polite" : undefined} className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
      <AlertCircle size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p id={id} role="alert" className="mt-1 flex items-start gap-1 text-[11px] leading-4 font-semibold text-red-600">
      <AlertCircle size={12} aria-hidden="true" className="mt-px shrink-0" />
      {message}
    </p>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="shrink-0 text-[#6B6880]">{label}</dt>
      <dd className="min-w-0 text-right font-bold break-words">{value}</dd>
    </div>
  );
}

function SlotOption({
  entry,
  selected,
  locked,
  onSelect,
}: {
  entry: SlotEntry;
  selected: boolean;
  locked: boolean;
  onSelect: (slotId: string) => void;
}) {
  const { slot, state } = entry;
  const meta = SLOT_STATE_META[state];
  const StateIcon = meta.icon;
  const isAvailable = state === "available";
  const isSelected = isAvailable && selected;
  const startLabel = formatTime(slot.startTime);
  const endLabel = formatTime(slot.endTime);
  const modeLabel = slot.mode === "online" ? "Online" : "In-person";

  return (
    <button
      type="button"
      data-state={state}
      data-selected={isSelected || undefined}
      disabled={!isAvailable || locked}
      aria-pressed={isAvailable ? isSelected : undefined}
      aria-label={`${startLabel} to ${endLabel}, ${modeLabel}, ${formatCurrency(
        slot.fee,
      )}, ${isSelected ? "Selected" : meta.label}${
        isAvailable ? "" : ", not selectable"
      }`}
      onClick={() => onSelect(slot._id)}
      className={`min-w-0 rounded-xl border px-2.5 py-2 text-left transition ${focusRing} ${
        isSelected
          ? "border-[#1F1A3D] bg-[#1F1A3D] text-white"
          : meta.card
      }`}
    >
      <span className="flex items-center justify-between gap-1">
        <span className="text-sm font-extrabold tabular-nums">{startLabel}</span>
        {isSelected ? (
          <CheckCircle2 size={14} aria-hidden="true" className="text-[#FF9C82]" />
        ) : (
          <StateIcon size={13} aria-hidden="true" className="opacity-60" />
        )}
      </span>
      <span className="block text-[10px] opacity-70">to {endLabel}</span>
      <span className="mt-1 flex flex-wrap items-center justify-between gap-x-1 text-[10px] font-semibold">
        <span className="inline-flex items-center gap-1">
          {slot.mode === "online" ? (
            <Video size={11} aria-hidden="true" />
          ) : (
            <MapPin size={11} aria-hidden="true" />
          )}
          {modeLabel}
        </span>
        <span className="tabular-nums">{formatCurrency(slot.fee)}</span>
      </span>
      {!isAvailable && <span className="block text-[10px] font-bold">{meta.label}</span>}
    </button>
  );
}
