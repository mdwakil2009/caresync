
"use client";

import { useState, type FormEvent, type ReactElement } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Clock3,
  MapPin,
  Video,
  X,
  Plus,
  Banknote,
  Loader2,
  Pencil,
} from "lucide-react";

import { notify } from "@/lib/toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createDoctorSlot,
  updateDoctorSlot,
} from "@/lib/actions/dashboard/operator.action";

type ConsultationMode = "online" | "in-person";

export type DoctorSlot = {
  _id?: string;
  id?: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: ConsultationMode;
  status?: string;
};

type Props = {
  slot?: DoctorSlot;
  trigger?: ReactElement;
};

export function SlotFormDialog({ slot, trigger }: Props) {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [fee, setFee] = useState("");
  const [mode, setMode] = useState<ConsultationMode>("online");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = Boolean(slot);

  const today = new Date().toLocaleDateString("en-CA");

  const resetForm = () => {
    setDate("");
    setStartTime("");
    setEndTime("");
    setFee("");
    setMode("online");
    setError("");
  };

  const openDialog = () => {
    if (slot) {
      setDate(slot.date?.slice(0, 10) || "");
      setStartTime(slot.startTime || "");
      setEndTime(slot.endTime || "");
      setFee(String(slot.fee ?? ""));
      setMode(slot.mode || "online");
      setError("");
    } else {
      resetForm();
    }

    setIsOpen(true);
  };

  const closeDialog = () => {
    if (isSubmitting) return;

    setIsOpen(false);
    resetForm();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (date < today) {
      const message = "Please select today or a future date.";
      setError(message);
      notify.error(message);
      return;
    }

    if (startTime >= endTime) {
      const message = "End time must be later than start time.";

      setError(message);

      notify.error(message, {
        description: "Please select a valid consultation time.",
      });

      return;
    }

    const consultationFee = Number(fee);

    if (!Number.isFinite(consultationFee) || consultationFee <= 0) {
      const message = "Please enter a valid consultation fee.";
      setError(message);
      notify.error(message);
      return;
    }

    setIsSubmitting(true);

    try {
      const input = {
        date,
        startTime,
        endTime,
        fee: consultationFee,
        mode,
      };

      const slotId = slot?._id || slot?.id;

      const result = isEditing
        ? slotId
          ? await updateDoctorSlot(slotId, input)
          : { success: false, message: "Slot ID not found." }
        : await createDoctorSlot(input);

      if (!result.success) {
        setError(result.message || "Failed to save slot.");
        notify.error(result.message || "Failed to save slot.");
        return;
      }

      notify.success(
        isEditing
          ? "Slot updated successfully!"
          : "Slot created successfully!",
        {
          description: isEditing
            ? "Your consultation slot has been updated."
            : "Your consultation slot is now available.",
        }
      );

      setIsOpen(false);
      resetForm();

      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong.";

      setError(message);
      notify.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Add New Slot / Edit Slot Trigger */}
      {trigger ? (
        <span onClick={openDialog} className="inline-flex">
          {trigger}
        </span>
      ) : (
        <Button
          type="button"
          onClick={openDialog}
          className="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[13px] font-semibold"
        >
          <Plus size={16} />
          Add New Slot
        </Button>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-3 backdrop-blur-sm sm:p-4"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !isSubmitting
            ) {
              closeDialog();
            }
          }}
        >
          {/* Dialog */}
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="slot-dialog-title"
            className="flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-2xl"
          >
            {/* Sticky Header */}
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-line/70 bg-gradient-to-r from-surface/60 to-brand-soft/60 px-5 py-4 sm:px-6 sm:py-5">
              <div className="flex min-w-0 items-start gap-3.5">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-ink to-brand text-white shadow-[0_12px_24px_-14px_rgba(25,63,91,0.65)]">
                  {isEditing ? (
                    <Pencil size={19} />
                  ) : (
                    <CalendarDays size={19} />
                  )}
                </div>

                <div className="min-w-0">
                  <h2
                    id="slot-dialog-title"
                    className="text-lg font-bold tracking-tight text-ink"
                  >
                    {isEditing ? "Update Slot" : "Create New Slot"}
                  </h2>

                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                    Set your availability for patient consultations.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={closeDialog}
                disabled={isSubmitting}
                aria-label="Close dialog"
                className="shrink-0 rounded-xl text-ink-muted hover:bg-white hover:text-ink"
              >
                <X size={16} />
              </Button>
            </div>

            {/* Scrollable Form Body */}
            <form
              id="slot-form"
              onSubmit={handleSubmit}
              className="cs-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5"
            >
              {/* Date */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="slot-date"
                  className="text-[13px] font-semibold text-ink"
                >
                  Consultation Date
                </Label>

                <div className="relative">
                  <CalendarDays
                    size={15}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
                  />

                  <Input
                    id="slot-date"
                    type="date"
                    min={today}
                    required
                    disabled={isSubmitting}
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className="h-11 pl-10"
                  />
                </div>
              </div>

              {/* Consultation Time */}
              <div className="space-y-1.5">
                <Label className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                  <Clock3 size={15} className="text-brand" />
                  Consultation Time
                </Label>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="start-time"
                      className="text-xs font-semibold text-ink"
                    >
                      Start Time
                    </Label>

                    <div className="relative">
                      <Clock3
                        size={14}
                        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
                      />

                      <Input
                        id="start-time"
                        type="time"
                        required
                        disabled={isSubmitting}
                        value={startTime}
                        onChange={(event) =>
                          setStartTime(event.target.value)
                        }
                        className="h-11 pl-9"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="end-time"
                      className="text-xs font-semibold text-ink"
                    >
                      End Time
                    </Label>

                    <div className="relative">
                      <Clock3
                        size={14}
                        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
                      />

                      <Input
                        id="end-time"
                        type="time"
                        required
                        disabled={isSubmitting}
                        value={endTime}
                        onChange={(event) =>
                          setEndTime(event.target.value)
                        }
                        className="h-11 pl-9"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Consultation Fee */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="consultation-fee"
                  className="text-[13px] font-semibold text-ink"
                >
                  Consultation Fee
                </Label>

                <div className="relative">
                  <Banknote
                    size={15}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
                  />

                  <Input
                    id="consultation-fee"
                    type="number"
                    min="1"
                    required
                    disabled={isSubmitting}
                    placeholder="Enter fee in BDT"
                    value={fee}
                    onChange={(event) => setFee(event.target.value)}
                    className="h-11 pl-10"
                  />
                </div>

                <p className="text-xs leading-relaxed text-ink-muted">
                  Set your consultation fee in Bangladeshi Taka (BDT).
                </p>
              </div>

              {/* Consultation Mode */}
              <div className="space-y-1.5">
                <Label className="text-[13px] font-semibold text-ink">
                  Consultation Mode
                </Label>

                <div className="grid grid-cols-2 gap-2.5">
                  {/* Online */}
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSubmitting}
                    onClick={() => setMode("online")}
                    aria-pressed={mode === "online"}
                    className={`h-auto justify-start gap-2.5 rounded-2xl p-3 text-left ${
                      mode === "online"
                        ? "border-brand bg-brand-soft hover:border-brand hover:bg-brand-soft"
                        : "border-line bg-white hover:border-line"
                    }`}
                  >
                    <span
                      className={`rounded-xl p-2 ring-1 ring-inset ${
                        mode === "online"
                          ? "bg-white text-brand ring-brand/10"
                          : "bg-surface text-ink-muted ring-line"
                      }`}
                    >
                      <Video size={15} />
                    </span>

                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold text-ink">
                        Online
                      </span>
                      <span className="mt-0.5 block text-xs font-normal text-ink-muted">
                        Video consultation
                      </span>
                    </span>
                  </Button>

                  {/* In-Person */}
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSubmitting}
                    onClick={() => setMode("in-person")}
                    aria-pressed={mode === "in-person"}
                    className={`h-auto justify-start gap-2.5 rounded-2xl p-3 text-left ${
                      mode === "in-person"
                        ? "border-brand bg-brand-soft hover:border-brand hover:bg-brand-soft"
                        : "border-line bg-white hover:border-line"
                    }`}
                  >
                    <span
                      className={`rounded-xl p-2 ring-1 ring-inset ${
                        mode === "in-person"
                          ? "bg-white text-brand ring-brand/10"
                          : "bg-surface text-ink-muted ring-line"
                      }`}
                    >
                      <MapPin size={15} />
                    </span>

                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold text-ink">
                        In-Person
                      </span>
                      <span className="mt-0.5 block text-xs font-normal text-ink-muted">
                        Clinic visit
                      </span>
                    </span>
                  </Button>
                </div>
              </div>

              {/* Validation Message */}
              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200/70 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-600"
                >
                  {error}
                </p>
              )}
            </form>

            {/* Sticky Footer */}
            <div className="sticky bottom-0 z-10 flex shrink-0 flex-col-reverse gap-2 border-t border-line/70 bg-white/95 px-5 py-4 backdrop-blur sm:flex-row sm:justify-end sm:px-6">
              <Button
                type="button"
                variant="outline"
                onClick={closeDialog}
                disabled={isSubmitting}
                className="h-11 rounded-xl px-4 text-[13px] font-semibold sm:min-w-24"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                form="slot-form"
                disabled={isSubmitting}
                className="h-11 gap-2 rounded-xl px-5 text-[13px] font-semibold"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    {isEditing ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>
                    {isEditing ? (
                      <Pencil size={14} />
                    ) : (
                      <Plus size={14} />
                    )}
                    {isEditing ? "Update Slot" : "Create Slot"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
