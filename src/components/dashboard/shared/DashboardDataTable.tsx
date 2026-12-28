import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export type DashboardColumn<T> = {
  /** Unique key, also used as the React key for header cells. */
  key: string;
  header: string;
  /** Cell content for one row. Defaults to the raw field value. */
  cell?: (row: T) => ReactNode;
  /** Tailwind width for the column, e.g. `"w-32"`. */
  className?: string;
};

/**
 * Typed table shell: renders real column structure with zero rows while the
 * data layer is still empty, so the layout never jumps when data arrives.
 */
export default function DashboardDataTable<T>({
  columns,
  rows,
  getRowKey,
  emptyMessage = "No records yet.",
  className,
}: {
  columns: DashboardColumn<T>[];
  rows: readonly T[];
  getRowKey: (row: T) => string;
  emptyMessage?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "cs-card overflow-hidden",
        className,
      )}
    >
      <div className="overflow-x-auto cs-scroll">
        <Table className="min-w-full">
          <TableHeader>
            <TableRow className="border-b border-[#eaf1f1] hover:bg-transparent">
              {columns.map((column) => (
                <TableHead key={column.key} className={column.className}>
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columns.length}
                  className="h-44 text-center"
                >
                  <div className="flex flex-col items-center justify-center gap-3">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-[#eaf3f3] text-[#2c706e]">
                      <Inbox className="size-5" aria-hidden="true" />
                    </span>
                    <p className="max-w-md text-[13px] leading-relaxed text-[#647c87]">
                      {emptyMessage}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={getRowKey(row)}>
                  {columns.map((column) => (
                    <TableCell key={column.key} className={column.className}>
                      {column.cell
                        ? column.cell(row)
                        : String(row[column.key as keyof T] ?? "")}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
