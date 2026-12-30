const cards = [0, 1, 2, 3];

/** Deterministic loading shell for the streamed Featured Doctors section. */
export default function FeaturedDoctorsSkeleton() {
  return (
    <section
      aria-label="Loading featured medical specialists"
      aria-busy="true"
      className="relative isolate overflow-hidden bg-gradient-to-b from-white to-surface py-14 sm:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <div className="mx-auto h-4 w-44 animate-pulse rounded-full bg-teal-100" />
          <div className="mx-auto h-8 w-80 max-w-full animate-pulse rounded-xl bg-slate-200/80" />
          <div className="mx-auto h-4 w-full max-w-lg animate-pulse rounded-full bg-slate-200/60" />
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-5 sm:mt-12">
          {cards.map((card) => (
            <div
              key={card}
              className="w-full max-w-[340px] rounded-3xl border border-slate-200/80 bg-white p-2.5 shadow-sm sm:w-[calc(50%-12px)] sm:max-w-[340px] lg:w-[calc(25%-18px)]"
            >
              <div className="h-[230px] animate-pulse rounded-[20px] bg-slate-100" />

              <div className="space-y-3 px-3 pb-3 pt-4">
                <div className="h-3 w-24 animate-pulse rounded-full bg-slate-200/70" />
                <div className="h-5 w-40 animate-pulse rounded-lg bg-slate-200/80" />

                <div className="space-y-2.5 pt-2">
                  <div className="h-8 animate-pulse rounded-lg bg-slate-100" />
                  <div className="h-8 animate-pulse rounded-lg bg-slate-100" />
                  <div className="h-8 animate-pulse rounded-lg bg-slate-100" />
                </div>

                <div className="flex items-end justify-between gap-2 border-t border-dashed border-slate-200 pt-3.5">
                  <div className="space-y-1.5">
                    <div className="h-2.5 w-20 animate-pulse rounded-full bg-slate-200/70" />
                    <div className="h-5 w-24 animate-pulse rounded-lg bg-slate-200/80" />
                  </div>

                  <div className="h-9 w-20 animate-pulse rounded-full bg-slate-200/80" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
