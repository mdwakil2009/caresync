import DashboardRoleGuard from "@/components/dashboard/shared/DashboardRoleGuard";

export const metadata = {
  title: "Operator Console",
};

export default function OperatorDashboardLayout({
  children,
}: LayoutProps<"/dashboard/operator">) {
  return <DashboardRoleGuard role="operator">{children}</DashboardRoleGuard>;
}
