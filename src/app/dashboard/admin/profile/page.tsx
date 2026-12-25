import type { Metadata } from "next";

import DashboardProfileTabs from "@/components/dashboard/shared/DashboardProfileTabs";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Manage your CareSync admin account.",
};

export default function AdminProfilePage() {
  return <DashboardProfileTabs role="admin" />;
}
