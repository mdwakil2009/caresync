"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, LoaderCircle } from "lucide-react";

import { markAppointmentCompleted } from "@/lib/actions/dashboard/operator.action";
import { notify } from "@/lib/toast";

export default function CompleteAppointmentButton({
  appointmentId,
  patientName,
}: {
  appointmentId: string;
  patientName: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleComplete = () => {
    startTransition(async () => {
      const result = await markAppointmentCompleted(appointmentId);

      if (result.success) {
        notify.success(
          result.message ||
            `Appointment with ${patientName} marked as completed.`,
          { id: `complete-appointment-${appointmentId}` },
        );
        router.refresh();
      } else {
        notify.error(
          result.message || "Failed to complete appointment.",
          { id: `complete-appointment-${appointmentId}` },
        );
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleComplete}
      disabled={isPending}
      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-brand/20 bg-brand-soft px-3 text-xs font-semibold text-brand transition hover:bg-brand hover:text-white focus-visible:ring-[3px] focus-visible:ring-brand/25 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
    >
      {isPending ? (
        <LoaderCircle className="size-3.5 animate-spin" />
      ) : (
        <CheckCircle2 className="size-3.5" />
      )}
      {isPending ? "Completing..." : "Mark completed"}
    </button>
  );
}
