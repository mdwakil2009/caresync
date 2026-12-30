"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Inbox,
  Mail,
  MailOpen,
  RefreshCw,
  Search,
} from "lucide-react";

import DashboardPageHeader from "@/components/dashboard/shared/DashboardPageHeader";
import type {
  SupportTicket,
  SupportTicketStatus,
} from "@/lib/actions/support.action";
import {
  getSupportTickets,
  type SupportTicketStatusCounts,
} from "@/lib/actions/support-admin.action";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

import SupportTicketDetailDialog, {
  SUPPORT_TICKETS_UPDATED_EVENT,
  TICKET_STATUS_STYLES,
  formatSupportDate,
} from "./SupportTicketDetailDialog";

const STATUS_OPTIONS: SupportTicketStatus[] = [
  "New",
  "In Progress",
  "Resolved",
];

const EMPTY_COUNTS: SupportTicketStatusCounts = {
  New: 0,
  "In Progress": 0,
  Resolved: 0,
  unread: 0,
  total: 0,
};

export default function AdminMessagesContent({
  initialTicketId = null,
}: {
  initialTicketId?: string | null;
}) {
  const router = useRouter();

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [statusCounts, setStatusCounts] =
    useState<SupportTicketStatusCounts>(EMPTY_COUNTS);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    initialTicketId,
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const fetchTickets = useCallback(
    async (options?: { silent?: boolean }) => {
      const silent = options?.silent === true;

      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const result = await getSupportTickets({
          page,
          limit: 10,
          status: statusFilter,
          search: search.trim(),
          unread: unreadOnly,
        });

        setTickets(result.tickets);
        setTotal(result.pagination.total);
        setTotalPages(Math.max(1, result.pagination.totalPages));
        setStatusCounts(result.statusCounts ?? EMPTY_COUNTS);
        setLoadError(null);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Could not load support messages.";

        setLoadError(message);

        if (silent) {
          console.error("Failed to refresh support messages:", error);
        }
      } finally {
        if (silent) {
          setRefreshing(false);
        } else {
          setLoading(false);
        }
      }
    },
    [page, statusFilter, search, unreadOnly],
  );

  // Debounced load whenever filters, page or an explicit refresh changes.
  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchTickets();
    }, 250);

    return () => clearTimeout(timer);
  }, [fetchTickets, refreshTick]);

  // Reload when a ticket is marked read/unread or its status changes.
  useEffect(() => {
    const handleRefresh = () => {
      setRefreshTick((value) => value + 1);
    };

    window.addEventListener(SUPPORT_TICKETS_UPDATED_EVENT, handleRefresh);

    return () => {
      window.removeEventListener(
        SUPPORT_TICKETS_UPDATED_EVENT,
        handleRefresh,
      );
    };
  }, []);

  const handleTicketUpdated = useCallback((updated: SupportTicket) => {
    setTickets((current) =>
      current.map((ticket) =>
        ticket._id === updated._id ? updated : ticket,
      ),
    );
  }, []);

  const handleCloseDialog = useCallback(
    (open: boolean) => {
      if (open) return;

      setSelectedTicketId(null);

      if (initialTicketId) {
        router.replace("/dashboard/admin/messages", { scroll: false });
      }
    },
    [initialTicketId, router],
  );

  const handleManualRefresh = useCallback(() => {
    setRefreshTick((value) => value + 1);

    notify.info("Refreshing support messages...", {
      id: "support-inbox-refresh",
      duration: 1600,
    });
  }, []);

  const summary = [
    {
      label: "New messages",
      value: statusCounts.New,
      icon: Mail,
      tile: "bg-sky-50 text-sky-700",
    },
    {
      label: "In progress",
      value: statusCounts["In Progress"],
      icon: Clock3,
      tile: "bg-amber-50 text-amber-700",
    },
    {
      label: "Resolved",
      value: statusCounts.Resolved,
      icon: CheckCircle2,
      tile: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Unread",
      value: statusCounts.unread,
      icon: Inbox,
      tile: "bg-brand-soft text-brand",
    },
  ];

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Support management"
        title="Customer Messages"
        description="Review customer requests, read the full message and keep ticket statuses up to date."
        actions={
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={loading || refreshing}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink transition hover:border-brand/40 hover:bg-surface focus-visible:ring-[3px] focus-visible:ring-brand/25 focus-visible:outline-none disabled:opacity-50"
          >
            <RefreshCw
              className={cn(
                "size-4",
                (loading || refreshing) && "animate-spin",
              )}
            />
            Refresh
          </button>
        }
      />

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(11,42,74,0.04)]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-ink-muted">{item.label}</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-ink">
                    {item.value}
                  </p>
                </div>
                <div
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-xl",
                    item.tile,
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, email or subject..."
            aria-label="Search support messages"
            className="h-11 w-full rounded-xl border border-line bg-surface/60 pr-4 pl-10 text-sm text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
          className="h-11 rounded-xl border border-line bg-white px-4 text-sm text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => {
            setUnreadOnly((value) => !value);
            setPage(1);
          }}
          aria-pressed={unreadOnly}
          className={cn(
            "inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition focus-visible:ring-[3px] focus-visible:ring-brand/25 focus-visible:outline-none",
            unreadOnly
              ? "border-brand bg-brand-soft text-brand"
              : "border-line bg-white text-ink hover:border-brand/40 hover:bg-surface",
          )}
        >
          {unreadOnly ? (
            <MailOpen className="size-4" />
          ) : (
            <Mail className="size-4" />
          )}
          Unread only
        </button>
      </div>

      {/* Messages list */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(11,42,74,0.04)]">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="font-bold text-ink">Support inbox</h2>
            <p className="mt-1 text-xs text-ink-muted">
              {total} message{total === 1 ? "" : "s"} match your filters
            </p>
          </div>
          <Inbox className="h-5 w-5 text-brand" aria-hidden="true" />
        </div>

        {loading ? (
          <div className="space-y-4 p-5" aria-busy="true">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse rounded-xl bg-line/70"
              />
            ))}
            <span className="sr-only">Loading support messages...</span>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-danger">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-bold text-ink">
              Could not load messages
            </h3>
            <p className="mt-2 max-w-sm text-sm text-ink-muted">
              {loadError}
            </p>
            <button
              type="button"
              onClick={() => setRefreshTick((value) => value + 1)}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-sm font-semibold text-white transition hover:bg-brand"
            >
              <RefreshCw className="size-4" />
              Try again
            </button>
          </div>
        ) : tickets.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-ink-muted">
              <Mail className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-bold text-ink">No messages found</h3>
            <p className="mt-2 text-sm text-ink-muted">
              {unreadOnly || statusFilter || search.trim()
                ? "Try adjusting your search or filters."
                : "New customer messages will appear here."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-line/70">
            {tickets.map((ticket) => (
              <button
                key={ticket._id}
                type="button"
                onClick={() => setSelectedTicketId(ticket._id)}
                className="flex w-full flex-col gap-3 px-5 py-5 text-left transition hover:bg-surface/70 focus-visible:bg-surface/70 focus-visible:outline-none sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand">
                    {ticket.name.charAt(0).toUpperCase()}
                    {!ticket.isRead && (
                      <span
                        className="absolute -top-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-brand"
                        aria-label="Unread"
                      />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3
                      className={cn(
                        "truncate text-ink",
                        ticket.isRead ? "font-semibold" : "font-bold",
                      )}
                    >
                      {ticket.name}
                    </h3>
                    <p className="truncate text-xs text-ink-muted">
                      {ticket.email}
                    </p>
                    <p className="mt-2 truncate text-sm font-medium text-ink-soft">
                      {ticket.subject}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-ink-muted">
                      {ticket.message}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                  <div className="flex items-center gap-2">
                    {!ticket.isRead && (
                      <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-bold tracking-wide text-brand uppercase">
                        Unread
                      </span>
                    )}
                    <span
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-semibold",
                        TICKET_STATUS_STYLES[ticket.status],
                      )}
                    >
                      {ticket.status}
                    </span>
                  </div>
                  <span className="text-xs text-ink-muted">
                    {formatSupportDate(ticket.createdAt)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && !loadError && tickets.length > 0 && (
          <div className="flex items-center justify-between border-t border-line px-5 py-4">
            <p className="text-xs text-ink-muted">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-soft transition hover:border-brand/40 hover:bg-surface disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-soft transition hover:border-brand/40 hover:bg-surface disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <SupportTicketDetailDialog
        ticketId={selectedTicketId}
        open={selectedTicketId !== null}
        onOpenChange={handleCloseDialog}
        onTicketUpdated={handleTicketUpdated}
      />
    </div>
  );
}
