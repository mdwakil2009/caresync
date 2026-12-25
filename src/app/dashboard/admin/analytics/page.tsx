import type { Metadata } from "next";
import { TrendingUp } from "lucide-react";

import { DashboardPlaceholderPage } from "@/components/dashboard/shared/DashboardPlaceholder";

export const metadata: Metadata = {
  title: "Analytics",
  description: "CareSync platform analytics.",
};

export default function AdminAnalyticsPage() {
  return (
    <DashboardPlaceholderPage
      title="Analytics"
      description="Platform growth, usage and revenue insights."
      icon={TrendingUp}
      emptyTitle="No analytics yet"
      emptyDescription="Charts for appointments, revenue and user growth will appear here once activity data is collected."
    />
  );
}
