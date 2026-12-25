import type { Metadata } from "next";
import { CalendarRange } from "lucide-react";

import { DashboardPlaceholderPage } from "@/components/dashboard/shared/DashboardPlaceholder";

export const metadata: Metadata = {
  title: "My Schedule",
  description: "Your daily consultation schedule.",
};

export default function OperatorSchedulePage() {
  return (
    <DashboardPlaceholderPage
      title="My Schedule"
      description="A day-by-day view of your consultations and availability."
      icon={CalendarRange}
      emptyTitle="No schedule yet"
      emptyDescription="Create slots in Manage Slots and your schedule will populate here automatically."
    />
  );
}
