import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import DashboardDataTable, {
  type DashboardColumn,
} from "./DashboardDataTable";
import DashboardEmptyState from "./DashboardEmptyState";
import DashboardPageHeader from "./DashboardPageHeader";

/**
 * Standard scaffold for a not-yet-implemented dashboard page:
 * page heading + honest empty state. No mock content.
 */
export function DashboardPlaceholderPage({
  title,
  description,
  icon,
  emptyTitle,
  emptyDescription,
  actions,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  emptyTitle: string;
  emptyDescription: string;
  actions?: ReactNode;
}) {
  return (
    <div className="space-y-5">
      <DashboardPageHeader
        title={title}
        description={description}
        actions={actions}
      />
      <DashboardEmptyState
        icon={icon}
        title={emptyTitle}
        description={emptyDescription}
      />
    </div>
  );
}

/**
 * Table variant of the scaffold: renders the real column structure with zero
 * rows so the layout is ready the moment the data layer lands.
 */
export function DashboardPlaceholderTable<T>({
  title,
  description,
  columns,
  emptyTitle,
  emptyDescription,
  actions,
}: {
  title: string;
  description: string;
  columns: DashboardColumn<T>[];
  emptyTitle: string;
  emptyDescription: string;
  actions?: ReactNode;
}) {
  return (
    <div className="space-y-5">
      <DashboardPageHeader
        title={title}
        description={description}
        actions={actions}
      />

      <div className="space-y-3">
        <DashboardDataTable
          columns={columns}
          rows={[]}
          getRowKey={() => ""}
          emptyMessage={`${emptyTitle}. ${emptyDescription}`}
        />
      </div>
    </div>
  );
}
