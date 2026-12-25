import { DashboardShellSkeleton } from "@/components/dashboard/shared/DashboardLoading";

/** Streams the shell skeleton while any dashboard route loads. */
export default function DashboardLoading() {
  return <DashboardShellSkeleton />;
}
