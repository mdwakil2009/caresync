"use client";

import Link from "next/link";
import { MotionConfig, motion, type Variants } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileCheck2,
  LockKeyhole,
  MapPin,
  Route,
  Search,
  Stethoscope,
  Video,
} from "lucide-react";

import SectionHeading from "@/components/Shared/SectionHeading";

const steps = [
  {
    label: "Discover",
    title: "Find a Doctor",
    description:
      "Search verified specialists by department, location and consultation fee.",
    icon: Search,
    features: [
      { icon: Stethoscope, text: "Browse specialties" },
      { icon: BadgeCheck, text: "Verified doctors" },
      { icon: MapPin, text: "Location and fees" },
    ],
  },
  {
    label: "Schedule",
    title: "Pick a Slot",
    description:
      "Choose the date, time and consultation mode that suit you best.",
    icon: CalendarDays,
    features: [
      { icon: CalendarDays, text: "Choose a date" },
      { icon: Clock3, text: "Available time slots" },
      { icon: Video, text: "Online or in-person" },
    ],
  },
  {
    label: "Confirm",
    title: "Instant Payment",
    description:
      "Pay securely through Stripe and receive your booking confirmation.",
    icon: CreditCard,
    features: [
      { icon: LockKeyhole, text: "Secure payment" },
      { icon: FileCheck2, text: "Payment verification" },
      { icon: BellRing, text: "Booking confirmation" },
    ],
  },
  {
    label: "Consult",
    title: "Get Consultation",
    description:
      "Meet your specialist online or at the clinic, then follow your status.",
    icon: Video,
    features: [
      { icon: Video, text: "Online consultation" },
      { icon: Stethoscope, text: "Specialist care" },
      { icon: CheckCircle2, text: "Track appointment" },
    ],
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

export default function HowItWorks() {
  return (
    <MotionConfig reducedMotion="user">
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="relative isolate scroll-mt-20 overflow-hidden bg-gradient-to-b from-white to-surface py-14 sm:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 top-24 -z-10 h-80 w-80 rounded-full bg-teal-200/30 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-80 w-80 rounded-full bg-sky-200/30 blur-[100px]"
        />

        <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
          <SectionHeading
            id="how-it-works-heading"
            eyebrow="How CareSync Works"
            eyebrowIcon={<Route size={14} aria-hidden="true" />}
            title="Better healthcare in"
            highlight="four simple steps"
            description="From finding a specialist to meeting them, everything happens in one place."
          />

          <motion.ol
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="mt-12 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
          >
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <motion.li
                  key={step.title}
                  variants={rise}
                  className="group relative flex flex-col"
                >
                  {/* Connector to the next step (desktop) */}
                  {index < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[calc(50%+40px)] top-8 hidden w-[calc(100%-60px)] border-t-2 border-dashed border-teal-600/30 lg:block"
                    />
                  )}

                  <div className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-ink to-brand text-white shadow-lg shadow-teal-900/20 transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-3 motion-reduce:transform-none">
                    <Icon size={27} strokeWidth={1.8} />
                    <span
                      aria-hidden="true"
                      className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-white bg-teal-300 text-[11px] font-extrabold text-ink"
                    >
                      {index + 1}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-1 flex-col rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition-[border-color,box-shadow] duration-300 group-hover:border-teal-600/40 group-hover:shadow-xl group-hover:shadow-ink/10">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-700">
                      {step.label}
                    </p>
                    <h3 className="mt-1.5 text-lg font-extrabold text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2 flex-1 text-[13px] leading-6 text-ink-soft">
                      {step.description}
                    </p>

                    <ul className="mt-4 space-y-2.5 border-t border-dashed border-slate-200 pt-4">
                      {step.features.map(({ icon: FeatureIcon, text }) => (
                        <li
                          key={text}
                          className="flex items-center gap-2.5 text-xs font-semibold text-slate-700"
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                            <FeatureIcon size={14} />
                          </span>
                          {text}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.li>
              );
            })}
          </motion.ol>

          <div className="mt-10 text-center">
            <Link
              href="/doctors"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-ink to-brand px-6 py-3 text-sm font-bold text-white shadow-md shadow-teal-900/20 transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              Start by finding a doctor
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
