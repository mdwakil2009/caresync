"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Bell,
  MessageSquare,
  RefreshCw,
  X,
} from "lucide-react";

import { getSupportTickets } from "@/lib/actions/support-admin.action";
import type { SupportTicket } from "@/lib/actions/support.action";
import { cn } from "@/lib/utils";

import SupportTicketDetailDialog, {
  SUPPORT_TICKETS_UPDATED_EVENT,
  formatSupportDate,
} from "./SupportTicketDetailDialog";

const POLL_INTERVAL_MS = 30_000;

export default function AdminMessageNotification() {
  const [isOpen, setIsOpen] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    null,
  );

  const fetchUnreadMessages = useCallback(async () => {
    try {
      const response = await getSupportTickets({
        page: 1,
        limit: 5,
        unread: true,
      });

      setTickets(response.tickets);
      setUnreadCount(response.statusCounts.unread);
      setLoadError(null);
    } catch (error) {
      console.error("Failed to load new messages:", error);
      setLoadError(
        error instanceof Error
          ? error.message
          : "Failed to load new messages.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      void fetchUnreadMessages();
    }, 0);

    const interval = setInterval(() => {
      void fetchUnreadMessages();
    }, POLL_INTERVAL_MS);

    const handleRefresh = () => {
      void fetchUnreadMessages();
    };

    window.addEventListener(SUPPORT_TICKETS_UPDATED_EVENT, handleRefresh);

    return () => {
      window.clearTimeout(initialTimer);
      clearInterval(interval);
      window.removeEventListener(
        SUPPORT_TICKETS_UPDATED_EVENT,
        handleRefresh,
      );
    };
  }, [fetchUnreadMessages]);

  const handleTicketUpdated = useCallback((updated: SupportTicket) => {
    setTickets((current) => {
      if (updated.isRead) {
        return current.filter((item) => item._id !== updated._id);
      }

      return current.map((item) =>
        item._id === updated._id ? updated : item,
      );
    });

    setUnreadCount((current) => {
      if (updated.isRead) {
        return Math.max(0, current - 1);
      }

      return current;
    });
  }, []);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setIsOpen((previous) => !previous);
          void fetchUnreadMessages();
        }}
        aria-label={`Notifications: ${unreadCount} unread message${
          unreadCount === 1 ? "" : "s"
        }`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="relative flex size-11 items-center justify-center rounded-xl border border-line bg-white text-ink shadow-sm transition hover:border-brand/40 hover:bg-surface focus-visible:ring-[3px] focus-visible:ring-brand/25 focus-visible:outline-none"
      >
        <Bell className="size-5" />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex min-w-5 items-center justify-center rounded-full border-2 border-white bg-danger px-1 py-0.5 text-[10px] leading-none font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <div className="absolute top-14 right-0 z-50 w-[min(370px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-white shadow-[0_24px_60px_-24px_rgba(11,42,74,0.4)]">
            <div className="flex items-center justify-between border-b border-line bg-surface/60 px-4 py-4">
              <div>
                <h3 className="text-sm font-bold text-ink">
                  Unread Messages
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {unreadCount} message{unreadCount !== 1 ? "s" : ""} waiting
                  for review
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  void fetchUnreadMessages();
                }}
                aria-label="Refresh notifications"
                className="rounded-lg p-1.5 text-ink-muted transition hover:bg-brand-soft hover:text-brand"
              >
                <RefreshCw
                  className={cn("size-4", isLoading && "animate-spin")}
                />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close notifications"
                className="rounded-lg p-1.5 text-ink-muted transition hover:bg-brand-soft hover:text-ink"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="cs-scroll max-h-[360px] overflow-y-auto">
              {isLoading && tickets.length === 0 ? (
                <div className="space-y-3 px-4 py-5">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-3"
                      aria-hidden="true"
                    >
                      <span className="size-9 animate-pulse rounded-xl bg-line" />
                      <div className="flex-1 space-y-2 pt-1">
                        <span className="block h-3 w-1/2 animate-pulse rounded-full bg-line" />
                        <span className="block h-2.5 w-3/4 animate-pulse rounded-full bg-line" />
                        <span className="block h-2.5 w-full animate-pulse rounded-full bg-line" />
                      </div>
                    </div>
                  ))}
                  <span className="sr-only">Loading messages...</span>
                </div>
              ) : loadError && tickets.length === 0 ? (
                <div className="flex flex-col items-center px-5 py-8 text-center">
                  <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-rose-50 text-danger">
                    <AlertCircle className="size-5" />
                  </div>
                  <p className="text-sm font-semibold text-ink">
                    Could not load messages
                  </p>
                  <p className="mt-1 max-w-[260px] text-xs text-ink-muted">
                    {loadError}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsLoading(true);
                      void fetchUnreadMessages();
                    }}
                    className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl bg-ink px-3.5 text-xs font-semibold text-white transition hover:bg-brand"
                  >
                    <RefreshCw className="size-3.5" />
                    Try again
                  </button>
                </div>
              ) : tickets.length === 0 ? (
                <div className="flex flex-col items-center px-5 py-9 text-center">
                  <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <MessageSquare className="size-5" />
                  </div>
                  <p className="text-sm font-semibold text-ink">
                    All caught up!
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    No unread messages right now.
                  </p>
                </div>
              ) : (
                tickets.map((ticket) => (
                  <button
                    key={ticket._id}
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      setSelectedTicketId(ticket._id);
                    }}
                    className="block w-full border-b border-line/70 px-4 py-3.5 text-left transition hover:bg-surface focus-visible:bg-surface focus-visible:outline-none"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                        <MessageSquare className="size-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-[13px] font-semibold text-ink">
                            {ticket.name}
                          </p>
                          <span
                            className="size-2 shrink-0 rounded-full bg-brand"
                            aria-label="Unread"
                          />
                        </div>

                        <p className="mt-1 truncate text-xs font-medium text-ink-soft">
                          {ticket.subject}
                        </p>

                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-ink-muted">
                          {ticket.message}
                        </p>

                        <p className="mt-2 text-[10px] text-ink-muted">
                          {formatSupportDate(ticket.createdAt)}
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>

            <Link
              href="/dashboard/admin/messages"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 border-t border-line bg-surface/40 px-4 py-3.5 text-xs font-bold text-brand transition hover:bg-brand-soft"
            >
              View All Messages
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </>
      )}

      <SupportTicketDetailDialog
        ticketId={selectedTicketId}
        open={selectedTicketId !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedTicketId(null);
          }
        }}
        onTicketUpdated={handleTicketUpdated}
      />
    </div>
  );
}
