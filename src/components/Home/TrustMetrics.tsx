"use client";

import { useEffect, useRef, useState } from "react";
import {
  MotionConfig,
  animate,
  motion,
  useInView,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import {
  Activity,
  CalendarCheck,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import SectionHeading from "@/components/Shared/SectionHeading";
import {
  getPublicAnalytics,
  type PublicAnalytics,
} from "@/lib/actions/analytics.action";

const metrics = [
  {
    key: "verifiedSpecialists" as const,
    label: "Verified Specialists",
    description: "Medical professionals approved to practise on CareSync.",
    icon: Stethoscope,
  },
  {
    key: "completedConsultations" as const,
    label: "Completed Consultations",
    description: "Appointments that reached a finished consultation.",
    icon: Activity,
  },
  {
    key: "activeAppointments" as const,
    label: "Confirmed Appointments",
    description: "Bookings currently confirmed with our specialists.",
    icon: CalendarCheck,
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

/** Counts up once when visible. Screen readers only hear the final value. */
function Counter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView || reduceMotion) return;

    const controls = animate(0, value, {
      duration: 1.4,
      ease,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });

    return () => controls.stop();
  }, [inView, reduceMotion, value]);

  return (
    <span ref={ref} className="tabular-nums">
      <span aria-hidden="true">
        {(reduceMotion ? value : display).toLocaleString("en-US")}
      </span>
      <span className="sr-only">{value.toLocaleString("en-US")}</span>
    </span>
  );
}

export default function TrustMetrics() {
  const [analytics, setAnalytics] = useState<PublicAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const result = await getPublicAnalytics();
        if (active && result.success && result.data) setAnalytics(result.data);
      } catch (error) {
        console.error("Trust metrics error:", error);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="trust"
        aria-labelledby="trust-heading"
        className="relative isolate scroll-mt-20 overflow-hidden bg-gradient-to-b from-white to-surface py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
          <SectionHeading
            id="trust-heading"
            eyebrow="The CareSync Impact"
            eyebrowIcon={<ShieldCheck size={14} aria-hidden="true" />}
            title="Healthcare that"
            highlight="makes a difference"
            description="Connecting patients and doctors, one appointment at a time."
          />

          <motion.div
            variants={rise}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="relative mt-12 overflow-hidden rounded-[32px] bg-gradient-to-br from-ink to-brand p-3 shadow-2xl shadow-ink/25 sm:p-4"
          >
            <span
              aria-hidden="true"
              className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10"
            />

            <ul className="relative grid gap-3 md:grid-cols-3">
              {metrics.map(({ key, label, description, icon: Icon }) => (
                <li
                  key={key}
                  className="rounded-3xl border border-white/15 bg-white/[0.08] p-6 text-center text-white transition-colors hover:bg-white/[0.14] sm:p-8"
                >
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-teal-700 shadow-lg">
                    <Icon size={23} />
                  </span>

                  <p className="mt-5 text-5xl font-extrabold leading-none tracking-tight">
                    {loading ? (
                      <span className="mx-auto block h-12 w-24 animate-pulse rounded-xl bg-white/20">
                        <span className="sr-only">Loading</span>
                      </span>
                    ) : analytics ? (
                      <Counter value={analytics[key]} />
                    ) : (
                      <span aria-label="Not available">—</span>
                    )}
                  </p>

                  <h3 className="mt-4 text-base font-bold text-teal-200">
                    {label}
                  </h3>
                  <p className="mx-auto mt-2 max-w-[260px] text-[13px] leading-6 text-teal-50/90">
                    {description}
                  </p>
                  {/* Metric values come from live public analytics, never hard-coded. */}
                </li>
              ))}
            </ul>
          </motion.div>

          <p
            role="status"
            className="mt-5 text-center text-xs font-semibold text-slate-500"
          >
            {!loading && !analytics
              ? "Live platform figures are temporarily unavailable."
              : "Figures come from CareSync platform records."}
          </p>
        </div>
      </section>
    </MotionConfig>
  );
}
