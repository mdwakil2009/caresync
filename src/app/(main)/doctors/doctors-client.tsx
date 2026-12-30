"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  LoaderCircle,
  MapPin,
  RotateCcw,
  Search,
  Share2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { notify } from "@/lib/toast";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type FilterValues = {
  search: string;
  specialization: string;
  location: string;
  minFee: string;
  maxFee: string;
  sort: string; // "sortBy:sortOrder"
};

const emptyFilters: FilterValues = {
  search: "",
  specialization: "",
  location: "",
  minFee: "",
  maxFee: "",
  sort: "createdAt:desc",
};

const sortOptions = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "experience:desc", label: "Most experienced" },
  { value: "experience:asc", label: "Least experienced" },
  { value: "consultationFee:asc", label: "Fee: low to high" },
  { value: "consultationFee:desc", label: "Fee: high to low" },
];

const fieldClass =
  "h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-ink outline-none transition placeholder:text-slate-400 hover:border-teal-300 focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-600/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white";

export function Reveal({
  children,
  delay = 0,
  lift = false,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  lift?: boolean;
  className?: string;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={className}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        whileHover={lift ? { y: -8 } : undefined}
        transition={{ type: "spring", stiffness: 120, damping: 18, delay }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}

export function Float({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={className}
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 5, delay, repeat: Infinity, ease: "easeInOut" }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}

export function ShareButton({ id, name }: { id: string; name: string }) {
  const share = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/doctors/${id}`,
      );
      notify.success("Profile link copied", { description: name });
    } catch {
      notify.error("Could not copy the link.");
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      aria-label={`Copy profile link of ${name}`}
      title="Copy profile link"
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-slate-200 text-slate-500 transition hover:border-teal-600 hover:bg-teal-50 hover:text-teal-700 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none active:scale-95 dark:border-slate-700 dark:hover:bg-slate-800"
    >
      <Share2 className="size-4" />
    </button>
  );
}

export function ErrorToast({ message }: { message: string }) {
  useEffect(() => {
    notify.error(message, { id: "doctors-error" });
  }, [message]);

  return null;
}

export function DoctorFilters({
  values,
  specialties,
  total,
  success,
}: {
  values: FilterValues;
  specialties: string[];
  total: number;
  success: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [draft, setDraft] = useState(values);
  const [showMore, setShowMore] = useState(
    Boolean(values.minFee || values.maxFee),
  );
  const shouldNotifyRef = useRef(false);
  const valuesKey = JSON.stringify(values);
  const [syncedValuesKey, setSyncedValuesKey] = useState(valuesKey);

  // Keep the fields in step with the URL (back button, links) without an
  // extra effect render pass.
  if (syncedValuesKey !== valuesKey) {
    setSyncedValuesKey(valuesKey);
    setDraft(JSON.parse(valuesKey) as FilterValues);
  }

  // Tell the visitor when the new results have arrived
  useEffect(() => {
    if (isPending || !shouldNotifyRef.current) return;
    shouldNotifyRef.current = false;
    if (!success) return;

    if (total === 0) {
      notify.info("No doctors matched. Try changing a filter.", {
        id: "doctor-search",
      });
    } else {
      notify.success(`${total} doctor${total === 1 ? "" : "s"} found`, {
        id: "doctor-search",
      });
    }
  }, [isPending, success, total]);

  const apply = (next: FilterValues) => {
    if (
      next.minFee &&
      next.maxFee &&
      Number(next.minFee) > Number(next.maxFee)
    ) {
      notify.error("Minimum fee cannot be higher than maximum fee.");
      return;
    }

    const [sortBy, sortOrder] = next.sort.split(":");
    const query = new URLSearchParams();

    Object.entries({
      search: next.search.trim(),
      specialization: next.specialization,
      location: next.location.trim(),
      minFee: next.minFee,
      maxFee: next.maxFee,
      sortBy,
      sortOrder,
    }).forEach(([key, value]) => {
      if (value) query.set(key, value);
    });

    setDraft(next);
    shouldNotifyRef.current = true;
    startTransition(() => {
      router.push(`/doctors?${query.toString()}`, { scroll: false });
    });
  };

  const update = (key: keyof FilterValues, value: string) =>
    setDraft((previous) => ({ ...previous, [key]: value }));

  const active = [
    { key: "search" as const, label: values.search },
    { key: "specialization" as const, label: values.specialization },
    { key: "location" as const, label: values.location },
    { key: "minFee" as const, label: values.minFee && `Min à§³${values.minFee}` },
    { key: "maxFee" as const, label: values.maxFee && `Max à§³${values.maxFee}` },
  ].filter((entry) => entry.label);

  return (
    <MotionConfig reducedMotion="user">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          apply(draft);
        }}
        className="rounded-[2rem] border border-white bg-white/90 p-4 shadow-2xl shadow-teal-900/10 backdrop-blur-xl sm:p-6 dark:border-slate-800 dark:bg-slate-900/90"
      >
        <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-teal-600" />
            <input
              type="search"
              aria-label="Doctor or specialty"
              placeholder="Search doctor or specialty..."
              value={draft.search}
              onChange={(event) => update("search", event.target.value)}
              className={`${fieldClass} pl-11`}
            />
          </div>

          <div className="relative">
            <MapPin className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-teal-600" />
            <input
              aria-label="Clinic or city"
              placeholder="Clinic or city..."
              value={draft.location}
              onChange={(event) => update("location", event.target.value)}
              className={`${fieldClass} pl-11`}
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-brand-dark px-7 text-sm font-semibold text-white shadow-lg shadow-teal-900/20 transition hover:bg-brand-dark focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.98] disabled:opacity-70"
          >
            {isPending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Search className="size-4" />
            )}
            Search
          </button>
        </div>

        {/* Department chips */}
        <div
          role="group"
          aria-label="Medical department"
          className="mt-4 flex gap-2 overflow-x-auto pb-2"
        >
          {["", ...specialties].map((specialty) => {
            const selected = values.specialization === specialty;

            return (
              <button
                key={specialty || "all"}
                type="button"
                aria-pressed={selected}
                onClick={() => apply({ ...draft, specialization: specialty })}
                className={`relative shrink-0 cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  selected
                    ? "border-transparent text-white"
                    : "border-slate-200 text-slate-600 hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:text-slate-300"
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="specialty-chip"
                    className="absolute inset-0 rounded-full bg-ink dark:bg-teal-700"
                  />
                )}
                <span className="relative">{specialty || "All"}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowMore((open) => !open)}
            aria-expanded={showMore}
            className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-300"
          >
            <SlidersHorizontal className="size-4" />
            {showMore ? "Hide fee filter" : "Filter by fee"}
          </button>

          <Select
            value={draft.sort}
            onValueChange={(value) => apply({ ...draft, sort: String(value) })}
          >
            <SelectTrigger
              aria-label="Sort doctors"
              className="h-10 w-48 rounded-xl border-slate-200 text-xs font-medium"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              position="popper"
              className="rounded-xl border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
            >
              {sortOptions.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  className="cursor-pointer rounded-lg py-2 text-xs focus:bg-slate-100 focus:text-slate-900 dark:focus:bg-slate-800 dark:focus:text-white"
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <AnimatePresence initial={false}>
          {showMore && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-2 gap-3 px-1 pt-4 pb-1 md:max-w-md">
                {(["minFee", "maxFee"] as const).map((key) => (
                  <input
                    key={key}
                    type="number"
                    min="0"
                    aria-label={key === "minFee" ? "Minimum fee" : "Maximum fee"}
                    placeholder={key === "minFee" ? "Min fee à§³" : "Max fee à§³"}
                    value={draft[key]}
                    onChange={(event) => update(key, event.target.value)}
                    className={fieldClass}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {active.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            {active.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => apply({ ...values, [key]: "" })}
                aria-label={`Remove filter ${label}`}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-100 dark:bg-slate-800 dark:text-teal-200"
              >
                {label}
                <X className="size-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => apply(emptyFilters)}
              className="inline-flex cursor-pointer items-center gap-1.5 px-2 text-xs font-semibold text-slate-500 hover:text-teal-700"
            >
              <RotateCcw className="size-3" />
              Reset all
            </button>
          </div>
        )}
      </form>
    </MotionConfig>
  );
}
