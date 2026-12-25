import type { Metadata } from "next";

import DashboardProfileTabs from "@/components/dashboard/shared/DashboardProfileTabs";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Manage your CareSync operator account.",
};

export default function OperatorProfilePage() {
  return <DashboardProfileTabs role="operator" />;
}
