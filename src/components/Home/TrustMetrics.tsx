
"use client";

import { useEffect, useState, useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useInView,
  useReducedMotion,
} from "framer-motion";

import {
  Activity,
  CalendarCheck,
  Stethoscope,
} from "lucide-react";

import {
  getPublicAnalytics,
  type PublicAnalytics,
} from "@/lib/actions/analytics.action";

/* ---------------------------------------
   Types & Initial Data
--------------------------------------- */

const initialAnalytics: PublicAnalytics = {
  verifiedSpecialists: 0,
  completedConsultations: 0,
  activeAppointments: 0,
};

const metrics = [
  {
    key: "verifiedSpecialists" as const,
    label: "Verified Specialists",
    description:
      "Qualified medical professionals dedicated to providing trusted care.",
    icon: Stethoscope,
    number: "01",
  },
  {
    key: "completedConsultations" as const,
    label: "Completed Consultations",
    description:
      "Meaningful healthcare connections built through expert consultations.",
    icon: Activity,
    number: "02",
  },
  {
    key: "activeAppointments" as const,
    label: "Confirmed Appointments",
    description:
      "Patients connected with specialists through seamless scheduling.",
    icon: CalendarCheck,
    number: "03",
  },
];

/* ---------------------------------------
   Animated Counter
--------------------------------------- */

type AnimatedCounterProps = {
  value: number;
  reduceMotion: boolean;
};

function AnimatedCounter({
  value,
  reduceMotion,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);

  const isInView = useInView(ref, {
    once: true,
    amount: 0.5,
  });

  const motionValue = useMotionValue(0);

  const springValue = useSpring(motionValue, {
    stiffness: 55,
    damping: 18,
    mass: 0.8,
  });

  const displayValue = useTransform(springValue, (latest) =>
    Math.round(latest).toLocaleString("en-US")
  );

  useEffect(() => {
    if (!isInView || reduceMotion) return;

    motionValue.set(value);
  }, [isInView, motionValue, value, reduceMotion]);

  return (
    <motion.span
      ref={ref}
      className="inline-block tabular-nums"
    >
      {reduceMotion
        ? value.toLocaleString("en-US")
        : displayValue}
    </motion.span>
  );
}

/* ---------------------------------------
   Main Component
--------------------------------------- */

export default function TrustMetrics() {
  const [analytics, setAnalytics] =
    useState<PublicAnalytics>(initialAnalytics);

  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const reduceMotion = useReducedMotion();

  /* Fetch Public Analytics */

  useEffect(() => {
    let isActive = true;

    const loadAnalytics = async () => {
      try {
        const result = await getPublicAnalytics();

        if (!isActive) return;

        if (result.success && result.data) {
          setAnalytics(result.data);
          setHasError(false);
        } else {
          setHasError(true);
        }
      } catch (error) {
        console.error("Trust metrics error:", error);

        if (isActive) {
          setHasError(true);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadAnalytics();

    return () => {
      isActive = false;
    };
  }, []);

  /* Animation Variants */

  const headingVariants = {
    hidden: {
      opacity: 0,
      y: reduceMotion ? 0 : 25,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.7,
        ease: "easeOut" as const,
      },
    },
  };

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.15,
      },
    },
  };

  const metricVariants = {
    hidden: {
      opacity: 0,
      y: reduceMotion ? 0 : 25,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.65,
        ease: "easeOut" as const,
      },
    },
  };

  /* Render */

  return (
    <section
      id="trust"
      className="relative isolate overflow-hidden bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* --------------------------------
            Section Heading
        -------------------------------- */}

        <motion.div
          variants={headingVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{
            once: true,
            amount: 0.3,
          }}
          className="mx-auto mb-14 max-w-3xl text-center sm:mb-16"
        >
          {/* Eyebrow */}

          <div className="mb-5 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-slate-300" />

            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-slate-500 sm:text-[11px]">
              The CareSync Impact
            </span>

            <span className="h-px w-8 bg-slate-300" />
          </div>

          {/* Main Heading */}

          <h2 className="text-[34px] font-bold leading-[1.13] tracking-[-0.045em] text-[#193F5B] sm:text-[44px] lg:text-[54px]">
            Healthcare That
            <span className="mt-2 block font-semibold text-slate-400">
              Makes A Difference.
            </span>
          </h2>

          {/* Heading Accent */}

          <div className="mx-auto mt-6 flex items-center justify-center gap-1.5">
            <span className="h-[3px] w-7 rounded-full bg-[#193F5B]" />
            <span className="h-[3px] w-2 rounded-full bg-slate-300" />
            <span className="h-[3px] w-2 rounded-full bg-slate-200" />
          </div>

          {/* Short Subtitle */}

          <p className="mt-6 text-[13px] font-medium tracking-wide text-slate-500 sm:text-[15px]">
            Connecting People. Empowering Doctors. Transforming Healthcare.
          </p>
        </motion.div>

        {/* --------------------------------
            Metrics
        -------------------------------- */}

        <div className="relative">

          <div className="h-px w-full bg-slate-200" />

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: true,
              amount: 0.15,
            }}
            className="grid grid-cols-1 sm:grid-cols-3 sm:divide-x sm:divide-slate-200"
          >
            {metrics.map((metric) => {
              const Icon = metric.icon;
              const value = analytics[metric.key];

              return (
                <motion.div
                  key={metric.key}
                  variants={metricVariants}
                  className="group relative flex flex-col items-center px-5 py-10 text-center sm:px-6 sm:py-11 lg:px-9 lg:py-12"
                >
                  {/* Icon Container */}

                  <div className="relative mb-7 flex h-[66px] w-[66px] items-center justify-center rounded-2xl border border-slate-200 bg-white text-[#193F5B] shadow-[0_4px_15px_rgba(25,63,91,0.03)] transition-all duration-500 group-hover:-translate-y-1 group-hover:border-[#193F5B] group-hover:shadow-[0_10px_25px_rgba(25,63,91,0.08)]">
                    <Icon
                      size={28}
                      strokeWidth={1.6}
                      className="transition-transform duration-500 group-hover:scale-110"
                    />

                    <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-[3px] border-white bg-[#193F5B]" />
                  </div>

                  {/* Sequence */}

                  <span className="mb-3 text-[10px] font-bold tracking-[0.24em] text-slate-400">
                    IMPACT / {metric.number}
                  </span>

                  {/* Number */}

                  <div className="flex min-h-[66px] items-center justify-center">
                    <span className="text-[46px] font-bold leading-none tracking-[-0.065em] text-[#193F5B] sm:text-[48px] lg:text-[56px]">
                      {loading ? (
                        <span className="animate-pulse text-slate-300">
                          000
                        </span>
                      ) : (
                        <AnimatedCounter
                          value={value}
                          reduceMotion={!!reduceMotion}
                        />
                      )}
                    </span>

                    {!loading && value > 0 && (
                      <span className="ml-1 text-3xl font-semibold text-[#193F5B]">
                        +
                      </span>
                    )}
                  </div>

                  {/* Metric Title */}

                  <h3 className="mt-4 text-[16px] font-bold tracking-tight text-[#193F5B] sm:text-[17px]">
                    {metric.label}
                  </h3>

                  {/* Metric Description */}

                  <p className="mt-3 max-w-[260px] text-[12px] leading-7 text-slate-500 sm:text-[13px]">
                    {metric.description}
                  </p>

                  {/* Bottom Accent */}

                  <div className="mt-7 h-[2px] w-0 bg-[#193F5B] transition-all duration-500 group-hover:w-10" />
                </motion.div>
              );
            })}
          </motion.div>

          <div className="h-px w-full bg-slate-200" />
        </div>

        {/* --------------------------------
            Bottom Statement
        -------------------------------- */}

        <motion.div
          initial={{
            opacity: 0,
            y: reduceMotion ? 0 : 15,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.7,
          }}
          className="mt-10 flex flex-col items-center justify-center gap-3 text-center sm:mt-12"
        >
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#193F5B]" />

            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#193F5B] sm:text-[11px]">
              Trust Built Through Better Care
            </p>

            <span className="h-1.5 w-1.5 rounded-full bg-[#193F5B]" />
          </div>

          <p className="max-w-xl text-[12px] leading-6 text-slate-400 sm:text-[13px]">
            Every connection brings us one step closer to better healthcare.
          </p>

          {hasError && (
            <p className="mt-2 text-xs text-slate-500">
              Live platform metrics are temporarily unavailable.
            </p>
          )}
        </motion.div>
      </div>
    </section>
  );
}
