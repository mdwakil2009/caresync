import { Skeleton } from "@/components/ui/skeleton";

/** Shell-level skeleton shown while the dashboard route streams in. */
export function DashboardShellSkeleton() {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-slate-50">
      {/* Sidebar */}
      <div className="hidden h-full w-[248px] shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-14 items-center gap-2.5 border-b border-slate-100 px-3.5">
          <Skeleton className="size-8 rounded-lg" />
          <div className="space-y-1.5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-2 w-14" />
          </div>
        </div>

        <div className="px-2.5 pt-2.5">
          <Skeleton className="h-[76px] rounded-lg" />
        </div>

        <div className="flex-1 space-y-1.5 px-2.5 py-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-8.5 rounded-lg" />
          ))}
        </div>

        <div className="space-y-1.5 border-t border-slate-100 px-2.5 py-2.5">
          <Skeleton className="h-8.5 rounded-lg" />
          <Skeleton className="h-8.5 rounded-lg" />
        </div>
      </div>

      {/* Header + content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-slate-200 bg-white px-3 sm:px-4">
          <Skeleton className="size-8 rounded-lg lg:hidden" />
          <Skeleton className="hidden size-8 rounded-lg lg:block" />
          <Skeleton className="hidden h-6 w-px sm:block" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-2.5 w-28 max-w-[40vw]" />
            <Skeleton className="h-3.5 w-40 max-w-[55vw]" />
          </div>
          <Skeleton className="size-8 rounded-full" />
        </div>

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-5 lg:px-6">
            <DashboardPageSkeleton />
          </div>
        </main>
      </div>
    </div>
  );
}

/** Page-level skeleton for a role overview (header + stats + section). */
export function DashboardPageSkeleton() {
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Skeleton className="h-6 w-60 max-w-[70vw]" />
        <Skeleton className="h-3.5 w-96 max-w-[85vw]" />
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-26 rounded-xl" />
        ))}
      </div>

      <div className="grid gap-3.5 lg:grid-cols-2">
        <Skeleton className="h-52 rounded-xl" />
        <Skeleton className="h-52 rounded-xl" />
      </div>
    </div>
  );
}

export default DashboardShellSkeleton;
