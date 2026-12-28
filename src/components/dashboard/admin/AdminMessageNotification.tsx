
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, MessageSquare, ArrowUpRight, X } from "lucide-react";
import { getSupportTickets } from "@/lib/actions/support-admin.action";


type SupportTicket = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "New" | "In Progress" | "Resolved";
  createdAt: string;
};

export default function AdminMessageNotification() {
  const [isOpen, setIsOpen] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const fetchNewMessages = useCallback(async () => {
    try {
      setIsLoading(true);

      const response = await getSupportTickets({
        page: 1,
        limit: 5,
        status: "New",
      });

      if (response.success) {
        setTickets(response.tickets);
        setUnreadCount(response.pagination.total);
      }
    } catch (error) {
      console.error("Failed to load new messages:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchNewMessages();

    const interval = setInterval(() => {
      void fetchNewMessages();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchNewMessages]);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setIsOpen((previous) => !previous);
          void fetchNewMessages();
        }}
        aria-label={`Notifications: ${unreadCount} new messages`}
        aria-expanded={isOpen}
        className="relative flex size-11 items-center justify-center rounded-xl border border-[#DCE5EF] bg-white text-[#193F5B] transition hover:border-[#378A88] hover:bg-[#F3F8F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#378A88]"
      >
        <Bell className="size-5" />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 py-0.5 text-[10px] font-bold leading-none text-white">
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

          <div className="absolute right-0 top-14 z-50 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#DCE5EF] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#EEF2F5] px-4 py-4">
              <div>
                <h3 className="text-sm font-bold text-[#193F5B]">
                  New Messages
                </h3>
                <p className="mt-0.5 text-xs text-[#71838D]">
                  {unreadCount} message{unreadCount !== 1 ? "s" : ""} waiting
                  for review
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-[#71838D] transition hover:bg-[#F1F5F7]"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="max-h-[360px] overflow-y-auto">
              {isLoading && tickets.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-[#71838D]">
                  Loading messages...
                </div>
              ) : tickets.length === 0 ? (
                <div className="flex flex-col items-center px-5 py-9 text-center">
                  <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-[#F0F6F6] text-[#378A88]">
                    <MessageSquare className="size-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#193F5B]">
                    All caught up!
                  </p>
                  <p className="mt-1 text-xs text-[#71838D]">
                    No new messages right now.
                  </p>
                </div>
              ) : (
                tickets.map((ticket) => (
                  <Link
                    key={ticket._id}
                    href="/dashboard/admin/messages"
                    onClick={() => setIsOpen(false)}
                    className="block border-b border-[#F0F3F5] px-4 py-3.5 transition hover:bg-[#F6FAFA] focus-visible:bg-[#F6FAFA] focus-visible:outline-none"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF3F3] text-[#378A88]">
                        <MessageSquare className="size-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-[13px] font-semibold text-[#193F5B]">
                            {ticket.name}
                          </p>
                          <span className="size-2 shrink-0 rounded-full bg-[#378A88]" />
                        </div>

                        <p className="mt-1 truncate text-xs font-medium text-[#425D6B]">
                          {ticket.subject}
                        </p>

                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#71838D]">
                          {ticket.message}
                        </p>

                        <p className="mt-2 text-[10px] text-[#91A0A8]">
                          {new Date(ticket.createdAt).toLocaleString("en-BD")}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>

            <Link
              href="/dashboard/admin/messages"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 border-t border-[#EEF2F5] px-4 py-3.5 text-xs font-bold text-[#378A88] transition hover:bg-[#F6FAFA]"
            >
              View All Messages
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
