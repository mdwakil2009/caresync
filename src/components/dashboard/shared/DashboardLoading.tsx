import { Skeleton } from "@/components/ui/skeleton";

/** Shell-level skeleton shown while the dashboard route streams in. */
export function DashboardShellSkeleton() {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#f4f7f8]">
      {/* Sidebar */}
      <div className="hidden h-full w-[264px] shrink-0 flex-col border-r border-[#e6eeee] bg-white lg:flex">
        <div className="flex h-[68px] items-center gap-2.5 border-b border-[#eef4f4] px-4">
          <Skeleton className="size-10 rounded-2xl" />
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-2 w-16" />
          </div>
        </div>

        <div className="px-3 pt-3">
          <Skeleton className="h-[86px] rounded-2xl" />
        </div>

        <div className="flex-1 space-y-1.5 px-3 py-4">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-10 rounded-xl" />
          ))}
        </div>

        <div className="space-y-1.5 border-t border-[#eef4f4] px-3 py-3">
          <Skeleton className="h-10 rounded-xl" />
          <Skeleton className="h-10 rounded-xl" />
        </div>
      </div>

      {/* Header + content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-[68px] shrink-0 items-center gap-3 border-b border-[#e6eeee] bg-white px-3 sm:px-5">
          <Skeleton className="size-10 rounded-xl lg:hidden" />
          <Skeleton className="hidden size-10 rounded-xl lg:block" />
          <Skeleton className="hidden h-7 w-px sm:block" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-2.5 w-28 max-w-[40vw]" />
            <Skeleton className="h-3.5 w-40 max-w-[55vw]" />
          </div>
          <Skeleton className="size-9 rounded-full" />
        </div>

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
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
    <div className="space-y-6">
      <div className="space-y-2.5">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-8 w-64 max-w-[70vw]" />
        <Skeleton className="h-4 w-96 max-w-[85vw]" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-[132px] rounded-2xl" />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}

export default DashboardShellSkeleton;
