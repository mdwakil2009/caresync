import type { Metadata } from "next";
import { TrendingUp } from "lucide-react";

import { DashboardPlaceholderPage } from "@/components/dashboard/shared/DashboardPlaceholder";

export const metadata: Metadata = {
  title: "Earnings & Analytics",
  description: "Your consultation earnings and performance.",
};

export default function OperatorEarningsPage() {
  return (
    <DashboardPlaceholderPage
      title="Earnings & Analytics"
      description="Revenue from completed consultations and practice insights."
      icon={TrendingUp}
      emptyTitle="No earnings data"
      emptyDescription="Earnings summaries and performance charts will appear here once payouts are tracked."
    />
  );
}
