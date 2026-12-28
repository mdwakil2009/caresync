"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Mail,
  Clock3,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import {
  type SupportTicket,
  type SupportTicketStatus,
} from "@/lib/actions/support.action";
import { getSupportTickets, updateSupportTicketStatus } from "@/lib/actions/support-admin.action";

const statusOptions: SupportTicketStatus[] = [
  "New",
  "In Progress",
  "Resolved",
];

const statusStyles: Record<SupportTicketStatus, string> = {
  New: "bg-blue-50 text-blue-700 border-blue-200",
  "In Progress": "bg-amber-50 text-amber-700 border-amber-200",
  Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

export default function AdminMessagesContent() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] =
    useState<SupportTicket | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const loadTickets = useCallback(async () => {
    setLoading(true);

    try {
      const result = await getSupportTickets({
        page,
        limit: 10,
        status: statusFilter,
        search: search.trim(),
      });

      setTickets(result.tickets);
      setTotal(result.pagination.total);
      setTotalPages(Math.max(1, result.pagination.totalPages));
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load support messages."
      );
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadTickets();
    }, 300);

    return () => clearTimeout(timer);
  }, [loadTickets]);

  const handleStatusChange = async (
    ticket: SupportTicket,
    status: SupportTicketStatus
  ) => {
    if (ticket.status === status) return;

    setUpdating(true);

    try {
      await updateSupportTicketStatus(ticket._id, status);

      toast.success("Ticket status updated.");

      setSelectedTicket((current) =>
        current?._id === ticket._id ? { ...current, status } : current
      );

      await loadTickets();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Status update failed."
      );
    } finally {
      setUpdating(false);
    }
  };

  const newCount = tickets.filter((ticket) => ticket.status === "New").length;
  const progressCount = tickets.filter(
    (ticket) => ticket.status === "In Progress"
  ).length;
  const resolvedCount = tickets.filter(
    (ticket) => ticket.status === "Resolved"
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#378A88]">
            Support management
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#193F5B] sm:text-3xl">
            Customer Messages
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review and manage messages submitted through CareSync.
          </p>
        </div>

        <button
          onClick={() => void loadTickets()}
          disabled={loading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-[#193F5B] transition hover:border-[#378A88] disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "New messages",
            value: newCount,
            icon: Mail,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "In progress",
            value: progressCount,
            icon: Clock3,
            color: "text-amber-600",
            bg: "bg-amber-50",
          },
          {
            label: "Resolved",
            value: resolvedCount,
            icon: CheckCircle2,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <p className="mt-2 text-3xl font-bold text-[#193F5B]">
                    {item.value}
                  </p>
                </div>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.bg} ${item.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, email or subject..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none focus:border-[#378A88] focus:bg-white"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
          className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm text-[#193F5B] outline-none focus:border-[#378A88]"
        >
          <option value="">All statuses</option>
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {/* Messages list */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-[#193F5B]">Support inbox</h2>
            <p className="mt-1 text-xs text-slate-500">
              {total} total messages
            </p>
          </div>
          <MessageSquare className="h-5 w-5 text-[#378A88]" />
        </div>

        {loading ? (
          <div className="space-y-4 p-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : tickets.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Mail className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-bold text-[#193F5B]">
              No messages found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              New customer messages will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {tickets.map((ticket) => (
              <button
                key={ticket._id}
                type="button"
                onClick={() => setSelectedTicket(ticket)}
                className="flex w-full flex-col gap-3 px-5 py-5 text-left transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#378A88]/10 text-sm font-bold text-[#378A88]">
                    {ticket.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-[#193F5B]">
                      {ticket.name}
                    </h3>
                    <p className="truncate text-xs text-slate-500">
                      {ticket.email}
                    </p>
                    <p className="mt-2 truncate text-sm font-medium text-slate-700">
                      {ticket.subject}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-400">
                      {ticket.message}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[ticket.status]}`}
                  >
                    {ticket.status}
                  </span>
                  <span className="text-xs text-slate-400">
                    {formatDate(ticket.createdAt)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && tickets.length > 0 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
            <p className="text-xs text-slate-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Ticket details */}
      {selectedTicket && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#102C40]/50 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ticket-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#378A88]">
                  Support ticket
                </p>
                <h2
                  id="ticket-title"
                  className="mt-1 text-xl font-bold text-[#193F5B]"
                >
                  Message details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200"
                aria-label="Close message details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-6 p-5 sm:p-7">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-400">Customer name</p>
                  <p className="mt-1 font-semibold text-[#193F5B]">
                    {selectedTicket.name}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Email address</p>
                  <a
                    href={`mailto:${selectedTicket.email}`}
                    className="mt-1 block break-all font-semibold text-[#378A88] hover:underline"
                  >
                    {selectedTicket.email}
                  </a>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Submitted</p>
                  <p className="mt-1 text-sm font-medium text-[#193F5B]">
                    {formatDate(selectedTicket.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Subject</p>
                  <p className="mt-1 font-semibold text-[#193F5B]">
                    {selectedTicket.subject}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Customer message
                </p>
                <div className="whitespace-pre-wrap rounded-xl bg-slate-50 p-5 text-sm leading-7 text-slate-700">
                  {selectedTicket.message}
                </div>
              </div>

              <div>
                <label
                  htmlFor="ticket-status"
                  className="mb-2 block text-sm font-semibold text-[#193F5B]"
                >
                  Update ticket status
                </label>

                <select
                  id="ticket-status"
                  value={selectedTicket.status}
                  disabled={updating}
                  onChange={(event) =>
                    void handleStatusChange(
                      selectedTicket,
                      event.target.value as SupportTicketStatus
                    )
                  }
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-[#378A88] disabled:opacity-50"
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="rounded-xl bg-[#193F5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#245575]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
