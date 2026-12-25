import DashboardRoleGuard from "@/components/dashboard/shared/DashboardRoleGuard";

export const metadata = {
  title: "Patient Dashboard",
};

export default function PatientDashboardLayout({
  children,
}: LayoutProps<"/dashboard/patient">) {
  return <DashboardRoleGuard role="patient">{children}</DashboardRoleGuard>;
}
