
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import {
  ArrowRight,
  Baby,
  Bone,
  Brain,
  Building2,
  Check,
  CreditCard,
  HeartPulse,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserRound,
  Video,
  type LucideIcon,
} from "lucide-react";

// --------------------------------------------------
// Data
// --------------------------------------------------

const specialties: { name: string; icon: LucideIcon }[] = [
  { name: "Cardiology", icon: HeartPulse },
  { name: "Neurology", icon: Brain },
  { name: "Pediatrics", icon: Baby },
  { name: "Dermatology", icon: UserRound },
  { name: "Orthopedics", icon: Bone },
  { name: "General Medicine", icon: Stethoscope },
];

const trustPoints = [
  "Admin-verified specialists",
  "Online & in-person visits",
  "Secure Stripe payments",
];

const steps = [
  { id: "find", label: "Find Doctor", title: "Choose a department" },
  { id: "slot", label: "Pick Slot", title: "Select a time that suits you" },
  { id: "pay", label: "Payment", title: "Pay securely to book" },
  { id: "consult", label: "Consult", title: "Meet your specialist" },
] as const;

type StepId = (typeof steps)[number]["id"];

const sampleSlots = ["10:00 AM", "11:30 AM", "04:00 PM", "06:30 PM"];

// --------------------------------------------------
// Motion Variants
// --------------------------------------------------

const container: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.1,
    },
  },
};

const rise: Variants = {
  hidden: {
    opacity: 0,
    y: 24,
    filter: "blur(5px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const cardEntrance: Variants = {
  hidden: {
    opacity: 0,
    y: 35,
    scale: 0.96,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.8,
      delay: 0.2,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

// --------------------------------------------------
// Specialist Search
// --------------------------------------------------

function SpecialistSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const params = new URLSearchParams();
    const term = query.trim();

    const match = specialties.find(
      (item) => item.name.toLowerCase() === term.toLowerCase(),
    );

    if (match) params.set("specialization", match.name);
    else if (term) params.set("search", term);

    if (city.trim()) params.set("location", city.trim());

    const qs = params.toString();
    router.push(qs ? `/doctors?${qs}` : "/doctors");
  };

  const field =
    "flex min-w-0 items-center gap-3 rounded-xl px-3.5 py-2 transition-all duration-300 focus-within:bg-teal-50 focus-within:ring-2 focus-within:ring-teal-600/30";

  return (
    <motion.form
      role="search"
      aria-label="Find a specialist"
      onSubmit={handleSubmit}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.25 }}
      className="grid gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-lg shadow-ink/[0.08] sm:grid-cols-[1.2fr_1fr_auto]"
    >
      <label className={field}>
        <Stethoscope size={18} className="shrink-0 text-teal-700" />

        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-bold text-ink">
            Specialty or condition
          </span>

          <input
            type="text"
            name="specialty"
            list="hero-specialties"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="e.g. Cardiology"
            className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
        </span>
      </label>

      <label className={field}>
        <MapPin size={18} className="shrink-0 text-teal-700" />

        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-bold text-ink">
            City
          </span>

          <input
            type="text"
            name="city"
            autoComplete="address-level2"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            placeholder="e.g. Dhaka"
            className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
        </span>
      </label>

      <motion.button
        type="submit"
        whileHover={{ scale: 1.035 }}
        whileTap={{ scale: 0.96 }}
        className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-bold text-white transition-colors hover:bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
      >
        <Search size={16} />
        Search
      </motion.button>

      <datalist id="hero-specialties">
        {specialties.map((item) => (
          <option key={item.name} value={item.name} />
        ))}
      </datalist>
    </motion.form>
  );
}

// --------------------------------------------------
// Booking Journey Preview
// --------------------------------------------------

function StepPanel({ step }: { step: StepId }) {
  if (step === "find") {
    return (
      <ul className="grid grid-cols-2 gap-2">
        {specialties.map(({ name, icon: Icon }, index) => (
          <motion.li
            key={name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.045 }}
          >
            <Link
              href={`/doctors?specialization=${encodeURIComponent(name)}`}
              className="flex h-full items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-[11px] font-bold text-ink transition-all duration-300 hover:border-teal-600/40 hover:bg-teal-50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 sm:text-xs"
            >
              <Icon size={16} className="shrink-0 text-teal-700" />
              {name}
            </Link>
          </motion.li>
        ))}
      </ul>
    );
  }

  if (step === "slot") {
    return (
      <div>
        <p className="mb-3 text-[11px] leading-5 text-slate-500">
          Each doctor publishes their own available times and fee.
        </p>

        <ul className="grid grid-cols-2 gap-2">
          {sampleSlots.map((slot, index) => (
            <motion.li
              key={slot}
              whileHover={{ scale: 1.035 }}
              className={`rounded-xl border p-3 text-center text-xs font-bold ${
                index === 1
                  ? "border-teal-700 bg-teal-700 text-white shadow-md shadow-teal-700/15"
                  : "border-slate-200 bg-white text-ink"
              }`}
            >
              {slot}
            </motion.li>
          ))}
        </ul>
      </div>
    );
  }

  if (step === "pay") {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <dl className="space-y-3 text-xs">
          {[
            ["Consultation fee", "Set by doctor"],
            ["Payment gateway", "Stripe"],
            ["Receipt", "In payment history"],
          ].map(([term, value]) => (
            <div key={term} className="flex justify-between gap-3">
              <dt className="text-slate-500">{term}</dt>
              <dd className="text-right font-bold text-ink">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 flex items-center gap-2 rounded-xl bg-teal-50 p-2.5 text-[11px] font-semibold text-teal-800">
          <CreditCard size={15} className="shrink-0" />
          Your payment status is saved with the booking.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {[
        { icon: Video, title: "Online video", text: "Consult from home" },
        { icon: Building2, title: "In-person", text: "Visit the clinic" },
        {
          icon: ShieldCheck,
          title: "Booking record",
          text: "Status saved to your account",
        },
      ].map(({ icon: Icon, title, text }, index) => (
        <motion.li
          key={title}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.07 }}
          className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-2.5"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-teal-700 shadow-sm">
            <Icon size={17} />
          </span>

          <span>
            <span className="block text-xs font-bold text-ink">
              {title}
            </span>
            <span className="block text-[10px] text-slate-500">
              {text}
            </span>
          </span>
        </motion.li>
      ))}
    </ul>
  );
}

// --------------------------------------------------
// Booking Journey
// --------------------------------------------------

function BookingJourney() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const step = steps[active];

  return (
    <motion.div
      whileHover={reduceMotion ? undefined : { y: -5 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="relative rounded-[26px] bg-gradient-to-br from-ink via-brand to-teal-700 p-3 shadow-xl shadow-ink/20 sm:p-3.5"
    >
      {/* Card header */}
      <div className="flex items-center justify-between px-2 pb-3 pt-1.5 text-white">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-teal-200">
            How CareSync works
          </p>

          <p className="mt-1 text-base font-bold">
            From search to consultation
          </p>
        </div>

        <motion.div
          animate={
            reduceMotion
              ? undefined
              : {
                  rotate: [0, 8, -8, 0],
                  scale: [1, 1.08, 1],
                }
          }
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-teal-100"
        >
          <HeartPulse size={19} />
        </motion.div>
      </div>

      {/* Main card */}
      <div className="rounded-[21px] bg-white p-3.5 sm:p-4">
        {/* Step progress */}
        <div className="grid grid-cols-4 gap-2">
          {steps.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(index)}
              aria-pressed={index === active}
              className="group min-w-0 rounded-lg pb-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-500 ${
                  index <= active ? "bg-teal-600" : "bg-slate-200"
                }`}
              />

              <span
                className={`mt-2 block text-[9px] font-bold transition-colors sm:text-[10px] ${
                  index === active ? "text-ink" : "text-slate-400"
                }`}
              >
                {index + 1}. {item.label}
              </span>
            </button>
          ))}
        </div>

        {/* Animated content */}
        <div className="mt-4 min-h-[218px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step.id}
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, x: 20, filter: "blur(3px)" }
              }
              animate={{
                opacity: 1,
                x: 0,
                filter: "blur(0px)",
              }}
              exit={
                reduceMotion
                  ? undefined
                  : { opacity: 0, x: -20, filter: "blur(3px)" }
              }
              transition={{
                duration: 0.3,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <h2 className="mb-3 text-sm font-extrabold text-ink">
                {step.title}
              </h2>

              <StepPanel step={step.id} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-[10px] font-medium text-slate-400">
            Illustrative preview
          </span>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setActive((active + 1) % steps.length)}
            className="flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-[10px] font-bold text-white transition-colors hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            {active === steps.length - 1 ? "Start again" : "Next step"}
            <ArrowRight size={13} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

// --------------------------------------------------
// Hero Section
// --------------------------------------------------

export default function HeroSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden bg-gradient-to-b from-surface via-white to-white lg:min-h-[calc(100svh-76px)]"
    >
      {/* Background grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(15,118,110,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,118,110,0.055)_1px,transparent_1px)] bg-[size:42px_42px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]"
      />

      {/* Animated background lights */}
      <motion.div
        aria-hidden="true"
        animate={
          reduceMotion
            ? undefined
            : {
                x: [0, -25, 0],
                y: [0, 20, 0],
                scale: [1, 1.08, 1],
              }
        }
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute -right-36 -top-36 -z-10 h-[390px] w-[390px] rounded-full bg-teal-300/20 blur-[100px]"
      />

      <motion.div
        aria-hidden="true"
        animate={
          reduceMotion
            ? undefined
            : {
                x: [0, 20, 0],
                y: [0, -15, 0],
              }
        }
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute -bottom-40 -left-32 -z-10 h-[350px] w-[350px] rounded-full bg-sky-300/15 blur-[100px]"
      />

      {/* Main layout */}
      <div className="mx-auto grid w-full max-w-[1280px] items-center gap-8 px-4 py-8 sm:px-6 sm:py-10 md:gap-10 lg:min-h-[calc(100svh-76px)] lg:grid-cols-[1.12fr_0.88fr] lg:gap-9 lg:px-8 lg:py-6 xl:gap-12">
        {/* Left content */}
        <motion.div
          variants={container}
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          className="min-w-0"
        >
          {/* Eyebrow */}
          <motion.p
            variants={rise}
            className="inline-flex items-center gap-2 rounded-full border border-teal-700/15 bg-white/90 px-3 py-1.5 text-[10px] font-bold text-teal-800 shadow-sm backdrop-blur-sm sm:text-xs"
          >
            <ShieldCheck size={14} />
            Telehealth & specialist care booking
          </motion.p>

          {/* Heading */}
          <motion.h1
            id="hero-heading"
            variants={rise}
            className="mt-4 max-w-[680px] text-[50px] font-extrabold leading-[1.12] tracking-tight text-ink sm:text-[42px] lg:mt-4 lg:text-[43px] xl:text-[49px] 2xl:text-[54px]"
          >
            Find the right specialist.{" "}
            <span className="bg-gradient-to-r from-teal-700 via-teal-600 to-sky-700 bg-clip-text text-transparent">
              Book with confidence.
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p
            variants={rise}
            className="mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7 lg:mt-4 lg:text-[14px] lg:leading-6 xl:text-[15px]"
          >
            Explore verified doctors, compare consultation fees and available
            slots, then book an online video or in-person visit in one place.
          </motion.p>

          {/* Search */}
          <motion.div variants={rise} className="mt-5 lg:mt-5">
            <SpecialistSearch />
          </motion.div>

          {/* Trust points */}
          <motion.ul
            variants={rise}
            className="mt-4 flex flex-wrap gap-x-4 gap-y-2 lg:gap-x-3"
          >
            {trustPoints.map((point) => (
              <li
                key={point}
                className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-700 sm:text-xs"
              >
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white">
                  <Check size={10} strokeWidth={3.5} />
                </span>
                {point}
              </li>
            ))}
          </motion.ul>

          {/* AI Assistant */}
          <motion.div variants={rise} className="mt-5 lg:mt-5">
            <Link
              href="/ai-assistant"
              className="group flex max-w-xl items-center gap-3 rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-white to-indigo-50/90 p-3 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-900/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <motion.span
                whileHover={{ rotate: 8, scale: 1.08 }}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-indigo-600 text-white shadow-md shadow-indigo-900/10"
              >
                <Sparkles size={19} />
              </motion.span>

              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-ink sm:text-sm">
                  Not sure which doctor you need?
                </span>

                <span className="mt-0.5 block text-[10px] text-slate-600 sm:text-xs">
                  Ask the AI Health Assistant to suggest a department.
                </span>
              </span>

              <ArrowRight
                size={16}
                className="shrink-0 text-indigo-600 transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

            <p className="mt-1.5 max-w-xl text-[11px] leading-4 text-slate-500">
              AI guidance does not replace professional medical advice. In an
              emergency, go to the nearest hospital.
            </p>
          </motion.div>
        </motion.div>

        {/* Right booking preview */}
        <motion.div
          variants={cardEntrance}
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          className="mx-auto w-full min-w-0 max-w-[470px] lg:max-w-[450px] xl:max-w-[470px]"
        >
          <BookingJourney />
        </motion.div>
      </div>
    </section>
  );
}
