"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Mail,
  MailOpen,
  RefreshCw,
  UserRound,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  SupportTicket,
  SupportTicketStatus,
} from "@/lib/actions/support.action";
import {
  getSupportTicketById,
  updateSupportTicketReadState,
  updateSupportTicketStatus,
} from "@/lib/actions/support-admin.action";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

export const SUPPORT_TICKETS_UPDATED_EVENT = "caresync:support-updated";

const STATUS_OPTIONS: SupportTicketStatus[] = [
  "New",
  "In Progress",
  "Resolved",
];

export const TICKET_STATUS_STYLES: Record<SupportTicketStatus, string> = {
  New: "border-sky-200 bg-sky-50 text-sky-700",
  "In Progress": "border-amber-200 bg-amber-50 text-amber-700",
  Resolved: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

export function formatSupportDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

export function broadcastSupportUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SUPPORT_TICKETS_UPDATED_EVENT));
  }
}

type SupportTicketDetailDialogProps = {
  ticketId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTicketUpdated?: (ticket: SupportTicket) => void;
};

/**
 * Shared admin support-message detail dialog.
 *
 * Fetches the full ticket from the backend (so the complete message is always
 * shown even if a list payload is truncated), marks it read on open, and lets
 * admins update status or mark it unread again.
 */
export default function SupportTicketDetailDialog({
  ticketId,
  open,
  onOpenChange,
  onTicketUpdated,
}: SupportTicketDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && ticketId ? (
        <DialogContent className="max-h-[min(90dvh,760px)] w-full gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <TicketDetailBody
            key={ticketId}
            ticketId={ticketId}
            onTicketUpdated={onTicketUpdated}
          />
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

function TicketDetailBody({
  ticketId,
  onTicketUpdated,
}: {
  ticketId: string;
  onTicketUpdated?: (ticket: SupportTicket) => void;
}) {
  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingRead, setUpdatingRead] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      try {
        const fetched = await getSupportTicketById(ticketId);

        if (cancelled) return;

        setTicket(fetched);
        setError(null);

        if (!fetched.isRead) {
          try {
            const updated = await updateSupportTicketReadState(ticketId, true);

            if (cancelled) return;

            setTicket(updated);
            onTicketUpdated?.(updated);
            broadcastSupportUpdate();
          } catch (readError) {
            console.error("Failed to mark ticket read:", readError);
          }
        }
      } catch (loadError) {
        if (cancelled) return;

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Failed to load message details.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void run();

    return () => {
      cancelled = true;
    };
  }, [attempt, onTicketUpdated, ticketId]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setAttempt((value) => value + 1);
  }, []);

  const handleStatusChange = useCallback(
    async (status: SupportTicketStatus) => {
      if (!ticket || ticket.status === status) return;

      setUpdatingStatus(true);

      try {
        const updated = await updateSupportTicketStatus(ticket._id, status);
        const next = updated ? updated : { ...ticket, status };

        setTicket(next);
        onTicketUpdated?.(next);
        broadcastSupportUpdate();
        notify.success("Ticket status updated.", {
          id: `support-status-${ticket._id}`,
        });
      } catch (statusError) {
        notify.error(
          statusError instanceof Error
            ? statusError.message
            : "Status update failed.",
          { id: `support-status-${ticket._id}` },
        );
      } finally {
        setUpdatingStatus(false);
      }
    },
    [onTicketUpdated, ticket],
  );

  const handleReadToggle = useCallback(async () => {
    if (!ticket) return;

    setUpdatingRead(true);

    try {
      const updated = await updateSupportTicketReadState(
        ticket._id,
        !ticket.isRead,
      );

      setTicket(updated);
      onTicketUpdated?.(updated);
      broadcastSupportUpdate();
      notify.success(
        updated.isRead
          ? "Marked as read."
          : "Marked as unread.",
        { id: `support-read-${ticket._id}` },
      );
    } catch (readError) {
      notify.error(
        readError instanceof Error
          ? readError.message
          : "Could not update read state.",
        { id: `support-read-${ticket._id}` },
      );
    } finally {
      setUpdatingRead(false);
    }
  }, [onTicketUpdated, ticket]);

  if (loading) {
    return (
      <div className="space-y-5 p-6" aria-busy="true">
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-lg font-bold text-ink">
            Loading message details...
          </DialogTitle>
          <DialogDescription className="sr-only">
            Fetching the full support request.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface/60 p-4">
          <span className="size-10 animate-pulse rounded-full bg-line" />
          <div className="flex-1 space-y-2">
            <span className="block h-3.5 w-1/3 animate-pulse rounded-full bg-line" />
            <span className="block h-3 w-1/2 animate-pulse rounded-full bg-line" />
          </div>
        </div>
        <div className="space-y-2">
          <span className="block h-3 w-full animate-pulse rounded-full bg-line" />
          <span className="block h-3 w-11/12 animate-pulse rounded-full bg-line" />
          <span className="block h-3 w-4/5 animate-pulse rounded-full bg-line" />
        </div>
        <div className="h-28 animate-pulse rounded-2xl bg-line/70" />
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="p-6">
        <DialogHeader className="space-y-2">
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-ink">
            <AlertCircle className="size-5 text-danger" />
            Could not load this message
          </DialogTitle>
          <DialogDescription className="text-sm text-ink-soft">
            {error || "The support ticket could not be found."}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={retry}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-sm font-semibold text-white transition hover:bg-brand"
          >
            <RefreshCw className="size-4" />
            Try again
          </button>
        </div>
      </div>
    );
  }

  const initials = ticket.name.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="flex max-h-[min(90dvh,760px)] flex-col">
      <div className="border-b border-line bg-gradient-to-r from-surface to-white px-6 pt-6 pb-5 pr-14">
        <p className="cs-eyebrow">Support ticket</p>
        <DialogHeader className="mt-1.5 space-y-1.5">
          <DialogTitle className="text-xl font-bold tracking-tight text-ink">
            Message details
          </DialogTitle>
          <DialogDescription className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
            <span>{ticket.subject}</span>
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                TICKET_STATUS_STYLES[ticket.status],
              )}
            >
              {ticket.status}
            </span>
            {!ticket.isRead && (
              <span className="inline-flex items-center rounded-full border border-brand/20 bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                Unread
              </span>
            )}
          </DialogDescription>
        </DialogHeader>
      </div>

      <div className="cs-scroll flex-1 space-y-5 overflow-y-auto p-6">
        <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface/60 p-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-ink to-brand text-sm font-bold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                <UserRound className="size-3.5 text-brand" aria-hidden="true" />
                {ticket.name}
              </p>
              <span className="hidden text-ink-muted sm:inline">·</span>
              <a
                href={`mailto:${ticket.email}`}
                className="inline-flex items-center gap-1.5 break-all text-xs font-semibold text-brand hover:underline"
              >
                <Mail className="size-3.5" aria-hidden="true" />
                {ticket.email}
              </a>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="size-3.5" aria-hidden="true" />
                Submitted {formatSupportDate(ticket.createdAt)}
              </span>
              {ticket.readAt && (
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  Read {formatSupportDate(ticket.readAt)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div>
          <p className="mb-2 text-[11px] font-bold tracking-[0.14em] text-ink-muted uppercase">
            Customer message
          </p>
          <div className="rounded-2xl border border-line bg-white p-5 text-sm leading-7 break-words whitespace-pre-wrap text-ink shadow-[0_1px_2px_rgba(11,42,74,0.04)]">
            {ticket.message}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="support-ticket-status"
              className="mb-2 block text-xs font-bold tracking-wide text-ink-soft uppercase"
            >
              Ticket status
            </label>
            <select
              id="support-ticket-status"
              value={ticket.status}
              disabled={updatingStatus}
              onChange={(event) =>
                void handleStatusChange(
                  event.target.value as SupportTicketStatus,
                )
              }
              className="h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-medium text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:opacity-60"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col justify-end">
            <span className="mb-2 block text-xs font-bold tracking-wide text-ink-soft uppercase">
              Read state
            </span>
            <button
              type="button"
              disabled={updatingRead}
              onClick={() => void handleReadToggle()}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink transition hover:border-brand/40 hover:bg-surface disabled:opacity-60"
            >
              {ticket.isRead ? (
                <>
                  <MailOpen className="size-4 text-brand" />
                  Mark as unread
                </>
              ) : (
                <>
                  <Mail className="size-4 text-brand" />
                  Mark as read
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <a
            href={`mailto:${ticket.email}?subject=${encodeURIComponent(
              `Re: ${ticket.subject}`,
            )}`}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-ink to-brand px-4 text-sm font-semibold text-white transition hover:shadow-lg hover:shadow-brand/20"
          >
            <Mail className="size-4" />
            Reply by email
          </a>
          <a
            href={`/dashboard/admin/messages?ticket=${ticket._id}`}
            className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-brand transition hover:bg-brand-soft"
          >
            <Clock3 className="size-4" />
            Open in inbox
          </a>
        </div>
      </div>
    </div>
  );
}
