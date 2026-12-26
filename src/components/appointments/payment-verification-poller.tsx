"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RefreshCw } from "lucide-react";

import { getCheckoutAppointment } from "@/lib/actions/dashboard/operator.action";

const POLL_INTERVAL_MS = 4000;
const MAX_AUTO_CHECKS = 15;

type ManualState = "idle" | "checking" | "pending" | "error";

const isSettledResult = (result: {
  success: boolean;
  appointment?: { paymentStatus?: string; status?: string } | null;
}) => {
  const appointment = result.appointment;

  return Boolean(
    result.success &&
      appointment &&
      ((appointment.paymentStatus === "Paid" &&
        appointment.status === "Confirmed") ||
        appointment.status === "Cancelled"),
  );
};

export default function PaymentVerificationPoller({
  sessionId,
}: {
  sessionId: string;
}) {
  const router = useRouter();
  const [autoPaused, setAutoPaused] = useState(false);
  const [restartKey, setRestartKey] = useState(0);
  const [manualState, setManualState] = useState<ManualState>("idle");

  // Poll the backend (which verifies with Stripe server-side) until the
  // appointment is confirmed, cancelled or the automatic window runs out.
  useEffect(() => {
    if (autoPaused) return;

    let cancelled = false;
    let timer: number | undefined;
    let attempts = 0;

    const check = async () => {
      if (cancelled) return;

      try {
        const result = await getCheckoutAppointment(sessionId);

        if (cancelled) return;

        const needsRefresh =
          isSettledResult(result) ||
          (!result.success &&
            (result.code === "UNAUTHORIZED" || result.code === "NOT_FOUND"));

        if (needsRefresh) {
          router.refresh();
          return;
        }
      } catch {
        // Transient network failure — keep polling.
      }

      attempts += 1;

      if (cancelled) return;

      if (attempts >= MAX_AUTO_CHECKS) {
        setAutoPaused(true);
        return;
      }

      timer = window.setTimeout(() => {
        void check();
      }, POLL_INTERVAL_MS);
    };

    timer = window.setTimeout(() => {
      void check();
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [sessionId, router, autoPaused, restartKey]);

  const handleManualCheck = async () => {
    if (manualState === "checking") return;

    setManualState("checking");

    try {
      const result = await getCheckoutAppointment(sessionId);

      if (
        isSettledResult(result) ||
        (!result.success &&
          (result.code === "UNAUTHORIZED" || result.code === "NOT_FOUND"))
      ) {
        router.refresh();
        return;
      }

      setManualState("pending");
      setAutoPaused(false);
      setRestartKey((key) => key + 1);
    } catch {
      setManualState("error");
    }
  };

  const isChecking = manualState === "checking";
  const waitingMessage =
    manualState === "error"
      ? "We couldn't check the payment status just now. Please try again."
      : autoPaused || manualState === "pending"
        ? "Still waiting for confirmation from Stripe. If you completed payment, it can take a moment to appear. Check again below."
        : "Waiting for Stripe payment confirmation. This page checks automatically and updates once CareSync verifies your payment.";

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2.5" aria-live="polite">
        <Loader2
          size={16}
          aria-hidden="true"
          className={`mt-0.5 shrink-0 text-amber-700 ${
            autoPaused || manualState === "pending" || manualState === "error"
              ? ""
              : "animate-spin"
          }`}
        />
        <p className="text-xs leading-5 text-amber-900">{waitingMessage}</p>
      </div>

      <button
        type="button"
        onClick={() => {
          void handleManualCheck();
        }}
        disabled={isChecking}
        className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-amber-300 bg-white px-3.5 text-xs font-bold text-amber-900 shadow-sm transition-colors hover:border-amber-400 hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isChecking ? (
          <Loader2 size={14} aria-hidden="true" className="animate-spin" />
        ) : (
          <RefreshCw size={14} aria-hidden="true" />
        )}
        {isChecking ? "Checking…" : "Check Payment Status"}
      </button>
    </div>
  );
}
