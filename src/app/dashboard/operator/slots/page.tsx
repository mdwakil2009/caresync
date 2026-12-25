import type { Metadata } from "next";
import { CalendarClock } from "lucide-react";

import { DashboardPlaceholderPage } from "@/components/dashboard/shared/DashboardPlaceholder";

export const metadata: Metadata = {
  title: "Manage Slots",
  description: "Create and manage your consultation slots.",
};

export default function OperatorSlotsPage() {
  return (
    <DashboardPlaceholderPage
      title="Manage Slots"
      description="Define the times patients can book consultations with you."
      icon={CalendarClock}
      emptyTitle="No slots created"
      emptyDescription="Slot creation and bulk availability tools will appear here once scheduling is implemented."
    />
  );
}
