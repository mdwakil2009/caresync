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
  CheckCircle2,
  ChevronsDown,
  CircleCheck,
  CircleSlash,
  Clock3,
  CreditCard,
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
  Wallet,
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
    badge: string;
    dot: string;
    card: string;
  }
> = {
  available: {
    label: "Available",
    icon: CircleCheck,
    badge: "bg-emerald-50 text-[#0D6046]",
    dot: "bg-[#0D6046]",
    card: "border-[#378A88]/25 bg-white hover:border-[#378A88] hover:bg-[#F6FAF9]",
  },
  booked: {
    label: "Booked",
    icon: CircleSlash,
    badge: "bg-red-50 text-red-700",
    dot: "bg-red-500",
    card: "cursor-not-allowed border-red-200/70 bg-red-50/40",
  },
  unavailable: {
    label: "Unavailable",
    icon: Ban,
    badge: "bg-slate-100 text-slate-500",
    dot: "bg-slate-400",
    card: "cursor-not-allowed border-slate-200 bg-slate-50",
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
  `w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#193F5B] shadow-sm transition-colors placeholder:text-[#9AA8A5] focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${
    invalid
      ? "border-red-400 focus:border-red-500 focus:ring-red-200"
      : "border-[#DCE7E4] focus:border-[#378A88] focus:ring-[#378A88]/20"
  }`;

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
  const slotListRef = useRef<HTMLDivElement | null>(null);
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

  // Keep a pre-selected slot (e.g. from the legacy ?slot= redirect) visible
  // inside the scrollable slot list without scrolling the whole page.
  useEffect(() => {
    if (!selectedSlotId) return;

    const container = slotListRef.current;
    if (!container) return;

    const selectedElement = container.querySelector<HTMLElement>(
      'button[data-selected="true"]',
    );
    if (!selectedElement) return;

    const containerRect = container.getBoundingClientRect();
    const elementRect = selectedElement.getBoundingClientRect();
    const stickyHeaderOffset = 36;

    if (
      elementRect.top < containerRect.top + stickyHeaderOffset ||
      elementRect.bottom > containerRect.bottom
    ) {
      container.scrollTop +=
        elementRect.top -
        containerRect.top -
        container.clientHeight / 2 +
        elementRect.height / 2;
    }
  }, [selectedSlotId]);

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
      document.getElementById(FIELD_IDS[firstInvalidField])?.focus();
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

  return (
    <section
      aria-labelledby="booking-heading"
      className="overflow-hidden rounded-2xl border border-[#193F5B]/10 bg-white shadow-[0_18px_50px_-32px_rgba(16,42,67,0.55)]"
    >
      {/* Panel Header */}
      <div className="relative overflow-hidden bg-[#102A43] px-4 py-4 text-white sm:px-5 sm:py-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-16 size-44 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -top-8 size-28 rounded-full border border-white/10"
        />

        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A8DCD5]">
              Book an appointment
            </p>
            <h2
              id="booking-heading"
              className="mt-1 text-xl font-bold tracking-tight sm:text-2xl"
            >
              Reserve Your Consultation
            </h2>
            <p className="mt-1 max-w-sm text-xs leading-5 text-slate-300">
              Choose an available slot, add your details and pay securely
              through Stripe.
            </p>
          </div>

          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#A8DCD5]"
          >
            <CalendarDays size={20} />
          </span>
        </div>

        <ol className="relative mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">
          <li className="rounded-full bg-white/10 px-2.5 py-1 text-white">
            1 · Slot
          </li>
          <li aria-hidden="true" className="text-slate-500">
            /
          </li>
          <li className="rounded-full bg-white/[0.06] px-2.5 py-1">
            2 · Details
          </li>
          <li aria-hidden="true" className="text-slate-500">
            /
          </li>
          <li className="rounded-full bg-white/[0.06] px-2.5 py-1">
            3 · Payment
          </li>
        </ol>
      </div>

      <form onSubmit={handleSubmit} noValidate className="divide-y divide-[#193F5B]/10">
        {/* STEP 1 — SLOT SELECTION */}
        <div className="p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <StepHeader
              step={1}
              title="Select Date & Time"
              subtitle="Pick an open consultation slot"
              icon={<Clock3 size={17} />}
            />

            {!slotsFailed && slotEntries.length > 0 && (
              <button
                type="button"
                onClick={refreshSlots}
                disabled={isRefreshing || submitting}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#DCE7E4] px-2.5 text-[11px] font-bold text-[#527F70] transition-colors hover:border-[#378A88] hover:bg-[#EFF5F2] hover:text-[#0D6046] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={13}
                  aria-hidden="true"
                  className={isRefreshing ? "animate-spin" : undefined}
                />
                {isRefreshing ? "Refreshing…" : "Refresh"}
              </button>
            )}
          </div>

          <div className="mt-4">
            {slotsFailed ? (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50/60 p-4 text-center"
              >
                <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-white text-red-600 shadow-sm">
                  <AlertCircle size={21} aria-hidden="true" />
                </span>
                <h4 className="mt-3 text-sm font-bold text-[#193F5B]">
                  Unable to load appointment slots
                </h4>
                <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-[#71817E]">
                  We couldn&apos;t fetch this doctor&apos;s availability. Please
                  try again.
                </p>
                <button
                  type="button"
                  onClick={refreshSlots}
                  disabled={isRefreshing}
                  className="mt-3 inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-[#193F5B] px-4 text-xs font-bold text-white transition-colors hover:bg-[#102A43] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw
                    size={13}
                    aria-hidden="true"
                    className={isRefreshing ? "animate-spin" : undefined}
                  />
                  {isRefreshing ? "Reloading…" : "Try Again"}
                </button>
              </div>
            ) : slotEntries.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#378A88]/30 bg-[#F4F7F8] px-4 py-8 text-center">
                <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-white text-[#378A88] shadow-sm">
                  <CalendarDays size={23} aria-hidden="true" />
                </span>
                <h4 className="mt-3 text-sm font-bold text-[#193F5B]">
                  No appointment slots yet
                </h4>
                <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-[#71817E]">
                  This doctor hasn&apos;t published any consultation slots. Please
                  check back soon or explore other specialists.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Legend / Counts */}
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[11px] font-semibold text-[#527F70]">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                    {(
                      [
                        "available",
                        "booked",
                        "unavailable",
                      ] as const
                    ).map((state) => (
                      <span
                        key={state}
                        className="inline-flex items-center gap-1.5"
                      >
                        <span
                          aria-hidden="true"
                          className={`size-2 rounded-full ${SLOT_STATE_META[state].dot}`}
                        />
                        {SLOT_STATE_META[state].label}
                        <span className="tabular-nums text-[#193F5B]">
                          {counts[state]}
                        </span>
                      </span>
                    ))}
                  </div>

                  {slotEntries.length > 3 && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#7B8C89]">
                      <ChevronsDown size={12} aria-hidden="true" />
                      Scroll for more
                    </span>
                  )}
                </div>

                {counts.available === 0 && (
                  <div
                    role="status"
                    className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-800"
                  >
                    <AlertCircle
                      size={15}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0"
                    />
                    <span>
                      No open slots right now. All listed times are booked or
                      no longer available.
                    </span>
                  </div>
                )}

                {selectedSlotUnavailable && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-800"
                  >
                    <AlertCircle
                      size={15}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0"
                    />
                    <span>
                      The slot you selected is no longer available. Please
                      choose another available time.
                    </span>
                  </div>
                )}

                {/* Scrollable Slot List — shows ~2–3 cards at a time */}
                <div
                  ref={slotListRef}
                  role="region"
                  aria-label="Available appointment slots. Scroll inside this list to see more times."
                  tabIndex={0}
                  className="max-h-[18.5rem] overflow-x-hidden overflow-y-auto overscroll-contain rounded-xl border border-[#193F5B]/10 bg-[#FBFDFC] p-2 [scrollbar-color:#9CC7C1_transparent] [scrollbar-width:thin] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] focus-visible:ring-offset-2 sm:max-h-[19rem] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#378A8840] [&::-webkit-scrollbar-thumb:hover]:bg-[#378A8899]"
                >
                  <div className="space-y-2">
                    {slotDays.map((day) => (
                      <div key={day.date}>
                        <div className="sticky top-0 z-10 -mx-2 mb-1.5 flex items-center justify-between gap-2 rounded-lg bg-[#FBFDFC]/95 px-2 py-1 backdrop-blur-sm">
                          <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#193F5B]">
                            <CalendarDays
                              size={13}
                              aria-hidden="true"
                              className="text-[#378A88]"
                            />
                            {formatSlotDate(day.date, {
                              weekday: "short",
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>

                          <span
                            className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${
                              day.availableCount > 0
                                ? "bg-emerald-50 text-[#0D6046]"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {day.availableCount > 0
                              ? `${day.availableCount} available`
                              : "No open slots"}
                          </span>
                        </div>

                        <div
                          role="group"
                          aria-label={`Available times on ${formatSlotDate(
                            day.date,
                            {
                              weekday: "long",
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            },
                          )}`}
                          className="grid grid-cols-1 gap-1.5"
                        >
                          {day.entries.map((entry) => (
                            <SlotOption
                              key={entry.slot._id}
                              entry={entry}
                              selected={selectedSlotId === entry.slot._id}
                              locked={submitting}
                              onSelect={handleSelectSlot}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* STEP 2 — PATIENT DETAILS */}
        <div className="p-4 sm:p-5">
          <StepHeader
            step={2}
            title="Patient Details"
            subtitle="Tell the doctor who the visit is for"
            icon={<UserRound size={17} />}
          />

          <div className="mt-3.5">
            {!viewer.isAuthenticated ? (
              <div className="rounded-xl border border-[#378A88]/25 bg-[#EFF5F2] p-4">
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0D6046] shadow-sm">
                    <LogIn size={18} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#193F5B]">
                      Sign in to book
                    </h4>
                    <p className="mt-1 text-xs leading-5 text-[#527F70]">
                      You can browse available slots without an account. Sign in
                      with a patient account to enter your details and continue
                      to secure payment.
                    </p>
                    <Link
                      href="/login"
                      className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#0D6046] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#102A43] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] focus-visible:ring-offset-2"
                    >
                      Sign In
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            ) : !viewer.isPatient ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-700 shadow-sm">
                    <ShieldAlert size={18} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#193F5B]">
                      Only patient accounts can book appointments
                    </h4>
                    <p className="mt-1 text-xs leading-5 text-amber-800">
                      You&apos;re signed in with a staff account. Switch to a
                      patient account to reserve and pay for a consultation.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  {/* Patient Name */}
                  <div className="min-w-0">
                    <label
                      htmlFor={FIELD_IDS.patientName}
                      className="mb-1.5 block text-xs font-bold text-[#193F5B]"
                    >
                      Patient Name{" "}
                      <span aria-hidden="true" className="text-red-500">
                        *
                      </span>
                    </label>
                    <div className="relative">
                      <UserRound
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7B8C89]"
                      />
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
                        aria-describedby={
                          visibleErrors.patientName
                            ? `${FIELD_IDS.patientName}-error`
                            : undefined
                        }
                        className={`${inputClassName(
                          Boolean(visibleErrors.patientName),
                        )} !pl-10`}
                      />
                    </div>
                    {visibleErrors.patientName && (
                      <FieldError
                        id={`${FIELD_IDS.patientName}-error`}
                        message={visibleErrors.patientName}
                      />
                    )}
                  </div>

                  {/* Patient Phone Number */}
                  <div className="min-w-0">
                    <label
                      htmlFor={FIELD_IDS.phone}
                      className="mb-1.5 block text-xs font-bold text-[#193F5B]"
                    >
                      Patient Phone Number{" "}
                      <span aria-hidden="true" className="text-red-500">
                        *
                      </span>
                    </label>
                    <div className="relative">
                      <Phone
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7B8C89]"
                      />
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
                        aria-describedby={
                          visibleErrors.phone
                            ? `${FIELD_IDS.phone}-error`
                            : undefined
                        }
                        className={`${inputClassName(
                          Boolean(visibleErrors.phone),
                        )} !pl-10`}
                      />
                    </div>
                    {visibleErrors.phone && (
                      <FieldError
                        id={`${FIELD_IDS.phone}-error`}
                        message={visibleErrors.phone}
                      />
                    )}
                  </div>
                </div>

                {/* Symptoms */}
                <div className="min-w-0">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor={FIELD_IDS.description}
                      className="block text-xs font-bold text-[#193F5B]"
                    >
                      Primary Symptoms / Reason for Visit{" "}
                      <span aria-hidden="true" className="text-red-500">
                        *
                      </span>
                    </label>
                    <span className="text-[10px] tabular-nums text-[#7B8C89]">
                      {symptoms.length}/2000
                    </span>
                  </div>
                  <div className="relative">
                    <FileText
                      size={16}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-3.5 text-[#7B8C89]"
                    />
                    <textarea
                      id={FIELD_IDS.description}
                      name="description"
                      rows={3}
                      value={symptoms}
                      onChange={handleFieldChange(setSymptoms)}
                      onBlur={() => markTouched("description")}
                      placeholder="Briefly describe your symptoms or why you want to see the doctor"
                      maxLength={2000}
                      required
                      disabled={submitting}
                      aria-invalid={Boolean(visibleErrors.description)}
                      aria-describedby={
                        visibleErrors.description
                          ? `${FIELD_IDS.description}-error`
                          : undefined
                      }
                      className={`${inputClassName(
                        Boolean(visibleErrors.description),
                      )} resize-y !pl-10`}
                    />
                  </div>
                  {visibleErrors.description && (
                    <FieldError
                      id={`${FIELD_IDS.description}-error`}
                      message={visibleErrors.description}
                    />
                  )}
                </div>

                {/* Medical History */}
                <div className="min-w-0">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor={FIELD_IDS.medicalHistory}
                      className="block text-xs font-bold text-[#193F5B]"
                    >
                      Relevant Medical History{" "}
                      <span className="font-medium text-[#71817E]">
                        (optional)
                      </span>
                    </label>
                    <span className="text-[10px] tabular-nums text-[#7B8C89]">
                      {medicalHistory.length}/1000
                    </span>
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
                    aria-describedby={
                      visibleErrors.medicalHistory
                        ? `${FIELD_IDS.medicalHistory}-error`
                        : undefined
                    }
                    className={`${inputClassName(
                      Boolean(visibleErrors.medicalHistory),
                    )} resize-y`}
                  />
                  {visibleErrors.medicalHistory && (
                    <FieldError
                      id={`${FIELD_IDS.medicalHistory}-error`}
                      message={visibleErrors.medicalHistory}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* STEP 3 — SUMMARY & PAYMENT */}
        <div className="p-4 sm:p-5">
          <StepHeader
            step={3}
            title="Review & Secure Payment"
            subtitle="Confirm your appointment details"
            icon={<CreditCard size={17} />}
          />

          <div className="mt-3.5 rounded-xl border border-[#DCE7E4] bg-[#F8FAF9] p-3.5">
            <dl className="space-y-2 text-xs">
              <SummaryRow label="Doctor" value={doctorName} />
              <SummaryRow
                label="Date"
                value={
                  selectedSlot
                    ? formatAppointmentDate(selectedSlot.date)
                    : "Select a slot"
                }
                muted={!selectedSlot}
              />
              <SummaryRow
                label="Time"
                value={
                  selectedSlot
                    ? `${formatTime(selectedSlot.startTime)} – ${formatTime(
                        selectedSlot.endTime,
                      )}`
                    : "Select a slot"
                }
                muted={!selectedSlot}
              />
              <SummaryRow
                label="Mode"
                value={
                  selectedSlot
                    ? getConsultationModeLabel(selectedSlot.mode)
                    : "Select a slot"
                }
                muted={!selectedSlot}
              />
              <SummaryRow
                label="Consultation fee"
                value={
                  selectedSlot ? formatCurrency(selectedSlot.fee) : "—"
                }
                muted={!selectedSlot}
              />
            </dl>

            <div className="mt-3.5 flex items-baseline justify-between gap-3 border-t border-dashed border-[#DCE7E4] pt-3.5">
              <span className="text-sm font-bold text-[#193F5B]">
                Total payable
              </span>
              <span className="text-2xl font-extrabold tracking-tight tabular-nums text-[#193F5B]">
                {selectedSlot ? formatCurrency(selectedSlot.fee) : "—"}
              </span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium leading-5 text-red-700"
            >
              <AlertCircle
                size={16}
                aria-hidden="true"
                className="mt-0.5 shrink-0"
              />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-3.5">
            {!viewer.isAuthenticated ? (
              <>
                <Link
                  href="/login"
                  className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(110deg,#0D6046_0%,#0D6046_45%,#378A88_100%)] bg-[length:220%_100%] bg-left px-4 text-sm font-bold text-white shadow-lg shadow-[#0D6046]/20 transition-all duration-500 hover:-translate-y-0.5 hover:bg-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] focus-visible:ring-offset-2 active:translate-y-0"
                >
                  <LockKeyhole size={16} aria-hidden="true" />
                  Sign In to Confirm &amp; Pay
                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
                <p className="mt-2.5 text-center text-[11px] leading-5 text-[#71817E]">
                  Sign in with a patient account to reserve this appointment and
                  continue to secure payment.
                </p>
              </>
            ) : !viewer.isPatient ? (
              <>
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-200 px-4 text-sm font-bold text-slate-500"
                >
                  <LockKeyhole size={16} aria-hidden="true" />
                  Patient Account Required
                </button>
                <p className="mt-2.5 text-center text-[11px] leading-5 text-[#71817E]">
                  Only patient accounts can confirm and pay for appointments.
                </p>
              </>
            ) : (
              <>
                <button
                  type="submit"
                  disabled={!selectedSlot || submitting}
                  aria-disabled={!selectedSlot || submitting}
                  className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(110deg,#0D6046_0%,#0D6046_45%,#378A88_100%)] bg-[length:220%_100%] bg-left px-4 text-sm font-bold text-white shadow-lg shadow-[#0D6046]/20 transition-all duration-500 hover:-translate-y-0.5 hover:bg-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] focus-visible:ring-offset-2 active:translate-y-0 disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:bg-none disabled:text-slate-500 disabled:shadow-none"
                >
                  {submitting ? (
                    <Loader2
                      size={17}
                      aria-hidden="true"
                      className="animate-spin"
                    />
                  ) : (
                    <LockKeyhole size={16} aria-hidden="true" />
                  )}
                  {submitting
                    ? "Redirecting to Secure Checkout…"
                    : "Confirm Appointment & Pay Securely"}
                  {!submitting && (
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  )}
                </button>

                <p className="mt-2.5 text-center text-[11px] leading-5 text-[#71817E]">
                  {selectedSlot
                    ? "You'll be redirected to Stripe's secure checkout. Your appointment is confirmed only after CareSync verifies your payment."
                    : "Select an available time slot above to continue."}
                </p>
              </>
            )}
          </div>

          <div className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-[#DCE9E5] bg-[#EFF5F2] px-3.5 py-2.5">
            <ShieldCheck
              size={16}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-[#0D6046]"
            />
            <p className="text-[11px] leading-5 text-[#527F70]">
              Payments are processed securely by Stripe. CareSync never stores
              your card details and verifies every payment on its server before
              confirming the appointment.
            </p>
          </div>
        </div>
      </form>
    </section>
  );
}

function StepHeader({
  step,
  title,
  subtitle,
  icon,
}: {
  step: number;
  title: string;
  subtitle: string;
  icon: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#193F5B] text-[11px] font-bold tabular-nums text-white"
      >
        0{step}
      </span>

      <div className="min-w-0">
        <h3 className="text-sm font-bold text-[#193F5B]">{title}</h3>
        <p className="mt-0.5 flex items-center gap-1.5 text-[11px] leading-4 text-[#71817E]">
          <span aria-hidden="true" className="text-[#378A88]">
            {icon}
          </span>
          {subtitle}
        </p>
      </div>
    </div>
  );
}

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-start gap-1.5 text-[11px] font-semibold leading-4 text-red-600"
    >
      <AlertCircle
        size={13}
        aria-hidden="true"
        className="mt-px shrink-0"
      />
      {message}
    </p>
  );
}

function SummaryRow({
  label,
  value,
  muted = false,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="shrink-0 text-[#71817E]">{label}</dt>
      <dd
        className={`min-w-0 break-words text-right font-semibold ${
          muted ? "text-[#9AA8A5]" : "text-[#193F5B]"
        }`}
      >
        {value}
      </dd>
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
      className={`group relative w-full rounded-xl border px-3 py-1.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88] focus-visible:ring-offset-2 ${
        isSelected
          ? "border-[#0D6046] bg-[#EFF5F2] shadow-[0_10px_22px_-16px_rgba(13,96,70,0.8)] ring-2 ring-[#0D6046]/20"
          : meta.card
      } ${isAvailable && !locked ? "active:scale-[0.99]" : ""}`}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${meta.badge}`}
          >
            <StateIcon size={10} aria-hidden="true" />
            {meta.label}
          </span>

          <span className="flex items-baseline gap-1 tabular-nums">
            <span
              className={`text-sm font-bold leading-none ${
                isAvailable ? "text-[#193F5B]" : "text-slate-500"
              }`}
            >
              {startLabel}
            </span>
            <span
              className={`text-[11px] font-medium ${
                isAvailable ? "text-[#71817E]" : "text-slate-400"
              }`}
            >
              – {endLabel}
            </span>
          </span>
        </span>

        {isSelected ? (
          <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-bold text-[#0D6046]">
            <CheckCircle2 size={13} aria-hidden="true" />
            Selected
          </span>
        ) : isAvailable ? (
          <span
            aria-hidden="true"
            className="size-3.5 shrink-0 rounded-full border-2 border-[#378A88]/35 transition-colors group-hover:border-[#0D6046]"
          />
        ) : (
          <LockKeyhole
            size={12}
            aria-hidden="true"
            className="shrink-0 text-slate-400"
          />
        )}
      </span>

      <span className="mt-1 flex items-center justify-between gap-2 border-t border-[#193F5B]/10 pt-1 text-[11px]">
        <span
          className={`inline-flex items-center gap-1.5 font-semibold ${
            isAvailable ? "text-[#527F70]" : "text-slate-500"
          }`}
        >
          {slot.mode === "online" ? (
            <Video size={12} aria-hidden="true" />
          ) : (
            <MapPin size={12} aria-hidden="true" />
          )}
          {modeLabel}
        </span>

        <span
          className={`inline-flex items-center gap-1 font-bold tabular-nums ${
            isAvailable ? "text-[#193F5B]" : "text-slate-500"
          }`}
        >
          <Wallet size={11} aria-hidden="true" className="text-[#378A88]" />
          {formatCurrency(slot.fee)}
        </span>
      </span>
    </button>
  );
}
