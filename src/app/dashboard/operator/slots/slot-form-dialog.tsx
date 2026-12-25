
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

import { toast } from "sonner";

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
      toast.error(message);
      return;
    }

    if (startTime >= endTime) {
      const message = "End time must be later than start time.";

      setError(message);

      toast.error(message, {
        description: "Please select a valid consultation time.",
      });

      return;
    }

    const consultationFee = Number(fee);

    if (!Number.isFinite(consultationFee) || consultationFee <= 0) {
      const message = "Please enter a valid consultation fee.";
      setError(message);
      toast.error(message);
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
        toast.error(result.message || "Failed to save slot.");
        return;
      }

      toast.success(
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
      toast.error(message);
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
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#3978ed] px-3.5 text-xs font-semibold text-white transition hover:bg-[#2865d8]"
        >
          <Plus size={16} />
          Add New Slot
        </Button>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-[3px]"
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
            className="flex max-h-[82vh] w-full max-w-[450px] flex-col overflow-hidden rounded-xl border border-border bg-background shadow-2xl sm:max-h-[80vh]"
          >
            {/* Sticky Header */}
            <div className="sticky top-0 z-10 flex shrink-0 items-start justify-between border-b border-border bg-background px-4 py-3.5">
              <div>
                <div className="mb-2 flex size-8 items-center justify-center rounded-lg bg-[#3978ed]/10 text-[#3978ed]">
                  {isEditing ? (
                    <Pencil size={17} />
                  ) : (
                    <CalendarDays size={17} />
                  )}
                </div>

                <h2
                  id="slot-dialog-title"
                  className="text-base font-bold text-foreground"
                >
                  {isEditing ? "Update Slot" : "Create New Slot"}
                </h2>

                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Set your availability for patient consultations.
                </p>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={closeDialog}
                disabled={isSubmitting}
                aria-label="Close dialog"
                className="size-7 rounded-lg text-muted-foreground hover:bg-muted"
              >
                <X size={16} />
              </Button>
            </div>

            {/* Scrollable Form Body */}
            <form
              id="slot-form"
              onSubmit={handleSubmit}
              className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5"
            >
              {/* Date */}
              <div className="space-y-1">
                <Label
                  htmlFor="slot-date"
                  className="text-[11px] font-semibold text-foreground"
                >
                  Consultation Date
                </Label>

                <div className="relative">
                  <CalendarDays
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />

                  <Input
                    id="slot-date"
                    type="date"
                    min={today}
                    required
                    disabled={isSubmitting}
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className="h-9 rounded-lg border-border bg-background pl-9 text-[11px] focus-visible:border-[#3978ed] focus-visible:ring-[#3978ed]/10"
                  />
                </div>
              </div>

              {/* Consultation Time */}
              <div className="space-y-1">
                <Label className="text-[11px] font-semibold text-foreground">
                  Consultation Time
                </Label>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <Label
                      htmlFor="start-time"
                      className="text-[10px] text-muted-foreground"
                    >
                      Start Time
                    </Label>

                    <div className="relative">
                      <Clock3
                        size={13}
                        className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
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
                        className="h-9 rounded-lg border-border bg-background pl-8 text-[11px] focus-visible:border-[#3978ed] focus-visible:ring-[#3978ed]/10"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label
                      htmlFor="end-time"
                      className="text-[10px] text-muted-foreground"
                    >
                      End Time
                    </Label>

                    <div className="relative">
                      <Clock3
                        size={13}
                        className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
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
                        className="h-9 rounded-lg border-border bg-background pl-8 text-[11px] focus-visible:border-[#3978ed] focus-visible:ring-[#3978ed]/10"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Consultation Fee */}
              <div className="space-y-1">
                <Label
                  htmlFor="consultation-fee"
                  className="text-[11px] font-semibold text-foreground"
                >
                  Consultation Fee
                </Label>

                <div className="relative">
                  <Banknote
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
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
                    className="h-9 rounded-lg border-border bg-background pl-9 text-[11px] placeholder:text-muted-foreground focus-visible:border-[#3978ed] focus-visible:ring-[#3978ed]/10"
                  />
                </div>

                <p className="text-[9px] text-muted-foreground">
                  Set your consultation fee in Bangladeshi Taka (BDT).
                </p>
              </div>

              {/* Consultation Mode */}
              <div className="space-y-1">
                <Label className="text-[11px] font-semibold text-foreground">
                  Consultation Mode
                </Label>

                <div className="grid grid-cols-2 gap-2">
                  {/* Online */}
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSubmitting}
                    onClick={() => setMode("online")}
                    aria-pressed={mode === "online"}
                    className={`h-auto justify-start gap-2 rounded-lg p-2 text-left ${
                      mode === "online"
                        ? "border-[#3978ed] bg-[#3978ed]/[0.06] hover:bg-[#3978ed]/[0.06]"
                        : "border-border hover:border-[#3978ed]/40"
                    }`}
                  >
                    <span
                      className={`rounded-md p-1.5 ${
                        mode === "online"
                          ? "bg-[#3978ed]/10 text-[#3978ed]"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <Video size={15} />
                    </span>

                    <span>
                      <span className="block text-[11px] font-semibold text-foreground">
                        Online
                      </span>
                      <span className="mt-0.5 block text-[9px] font-normal text-muted-foreground">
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
                    className={`h-auto justify-start gap-2 rounded-lg p-2 text-left ${
                      mode === "in-person"
                        ? "border-[#3978ed] bg-[#3978ed]/[0.06] hover:bg-[#3978ed]/[0.06]"
                        : "border-border hover:border-[#3978ed]/40"
                    }`}
                  >
                    <span
                      className={`rounded-md p-1.5 ${
                        mode === "in-person"
                          ? "bg-[#3978ed]/10 text-[#3978ed]"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <MapPin size={15} />
                    </span>

                    <span>
                      <span className="block text-[11px] font-semibold text-foreground">
                        In-Person
                      </span>
                      <span className="mt-0.5 block text-[9px] font-normal text-muted-foreground">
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
                  className="rounded-lg bg-red-50 px-2.5 py-2 text-[10px] leading-4 text-red-600"
                >
                  {error}
                </p>
              )}
            </form>

            {/* Sticky Footer */}
            <div className="sticky bottom-0 z-10 flex shrink-0 flex-col-reverse gap-2 border-t border-border bg-background px-4 py-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={closeDialog}
                disabled={isSubmitting}
                className="h-8 rounded-lg border-border px-4 text-[11px] font-semibold text-foreground hover:bg-muted"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                form="slot-form"
                disabled={isSubmitting}
                className="h-8 gap-1.5 rounded-lg bg-[#3978ed] px-4 text-[11px] font-semibold text-white hover:bg-[#2865d8]"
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
