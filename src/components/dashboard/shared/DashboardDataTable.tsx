import type { ReactNode } from "react";

import { cn } from "cn";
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
        "overflow-hidden rounded-xl border border-slate-200/80 bg-white",
        className,
      )}
    >
      <div className="overflow-x-auto">
        <Table className="min-w-full">
          <TableHeader className="bg-slate-50">
            <TableRow className="hover:bg-transparent">
              {columns.map((column) => (
                <TableHead
                  key={column.key}
                  className={cn("text-xs font-semibold text-slate-500", column.className)}
                >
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
                  className="h-28 text-center text-[13px] text-slate-500"
                >
                  {emptyMessage}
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
