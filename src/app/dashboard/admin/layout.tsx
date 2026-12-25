import DashboardRoleGuard from "@/components/dashboard/shared/DashboardRoleGuard";

export const metadata = {
  title: "Admin Console",
};

export default function AdminDashboardLayout({
  children,
}: LayoutProps<"/dashboard/admin">) {
  return <DashboardRoleGuard role="admin">{children}</DashboardRoleGuard>;
}
