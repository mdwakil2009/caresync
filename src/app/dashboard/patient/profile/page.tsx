import type { Metadata } from "next";

import DashboardProfileTabs from "@/components/dashboard/shared/DashboardProfileTabs";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Manage your CareSync patient account.",
};

export default function PatientProfilePage() {
  return <DashboardProfileTabs role="patient" />;
}
