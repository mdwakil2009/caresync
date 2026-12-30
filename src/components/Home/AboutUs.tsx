"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CalendarCheck,
  CheckCircle2,
  CircleDollarSign,
  HeartHandshake,
  HeartPulse,
  Hospital,
  LockKeyhole,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Target,
  Users,
  Video,
  Wallet,
  Workflow,
} from "lucide-react";

/* =========================================================
   DATA
========================================================= */

const features = [
  {
    number: "01",
    icon: Search,
    title: "Specialist Discovery",
    description:
      "Find suitable medical specialists by department, medical condition, location, and consultation fee.",
    label: "FIND YOUR SPECIALIST",
  },
  {
    number: "02",
    icon: CalendarCheck,
    title: "Smart Appointment Booking",
    description:
      "Explore available consultation slots and book appointments through an organized scheduling experience.",
    label: "EASY SCHEDULING",
  },
  {
    number: "03",
    icon: Video,
    title: "Flexible Consultations",
    description:
      "Choose available online video consultations or in-person appointments based on your needs.",
    label: "CONNECTED CONSULTATIONS",
  },
  {
    number: "04",
    icon: Wallet,
    title: "Secure Payment Workflow",
    description:
      "Complete consultation payments and keep track of payment and appointment status.",
    label: "PAYMENT TRANSPARENCY",
  },
  {
    number: "05",
    icon: HeartPulse,
    title: "AI Health Assistance",
    description:
      "Receive initial health guidance and explore relevant medical departments with responsible AI support.",
    label: "AI-POWERED GUIDANCE",
  },
  {
    number: "06",
    icon: Activity,
    title: "Organized Care Management",
    description:
      "Keep appointment information and consultation activity organized through role-based dashboards.",
    label: "CARE MANAGEMENT",
  },
];

const standards = [
  {
    number: "01",
    icon: BadgeCheck,
    title: "Specialist Verification",
    description:
      "Doctor credentials and submitted professional documents can be reviewed by administrators before profile approval.",
  },
  {
    number: "02",
    icon: CalendarCheck,
    title: "Reliable Scheduling",
    description:
      "Structured slot management and booking validation help prevent scheduling conflicts and double bookings.",
  },
  {
    number: "03",
    icon: LockKeyhole,
    title: "Secure Access",
    description:
      "Role-based authorization helps protect patient, specialist, and administrative platform workflows.",
  },
  {
    number: "04",
    icon: CircleDollarSign,
    title: "Payment Transparency",
    description:
      "Appointment fees, transaction references, and payment status are organized throughout the booking journey.",
  },
];

const patientBenefits = [
  "Search specialists by department and location.",
  "Compare consultation fees and available slots.",
  "Book online or in-person consultations.",
  "Track appointment and payment status.",
  "Access initial guidance through the AI assistant.",
];

const specialistBenefits = [
  "Create and maintain professional profiles.",
  "Manage consultation availability and slots.",
  "Review upcoming patient appointments.",
  "Review confirmed appointments and mark completed visits.",
  "Monitor appointment activity and earnings.",
];

const ecosystemItems = [
  {
    icon: Users,
    title: "Patients",
    description: "Discover specialists and manage appointments.",
    number: "01",
  },
  {
    icon: Stethoscope,
    title: "Medical Specialists",
    description: "Organize schedules and consultation workflows.",
    number: "02",
  },
  {
    icon: Hospital,
    title: "Clinics & Centers",
    description: "Connect healthcare providers with digital booking.",
    number: "03",
  },
  {
    icon: ShieldCheck,
    title: "Administrators",
    description: "Oversee verification and platform operations.",
    number: "04",
  },
];

const steps = [
  {
    number: "01",
    icon: Search,
    title: "Find a Doctor",
    description: "Explore verified specialist profiles.",
  },
  {
    number: "02",
    icon: CalendarCheck,
    title: "Pick a Slot",
    description: "Choose an available consultation time.",
  },
  {
    number: "03",
    icon: Wallet,
    title: "Instant Payment",
    description: "Complete the appointment payment.",
  },
  {
    number: "04",
    icon: Video,
    title: "Get Consultation",
    description: "Attend your online or in-person visit.",
  },
];

/* =========================================================
   ANIMATION
========================================================= */

const ease = [0.22, 1, 0.36, 1] as const;

const revealUp = {
  hidden: {
    opacity: 0,
    y: 30,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.75,
      ease,
    },
  },
};

const revealLeft = {
  hidden: {
    opacity: 0,
    x: -35,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.8,
      ease,
    },
  },
};

const revealRight = {
  hidden: {
    opacity: 0,
    x: 35,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.8,
      ease,
    },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

/* =========================================================
   REUSABLE COMPONENTS
========================================================= */

function SectionLabel({
  number,
  children,
}: {
  number?: string;
  children: ReactNode;
}) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="h-px w-9 bg-brand" />

      <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-brand">
        {children}
      </span>

      {number && (
        <span className="text-[10px] tracking-widest text-slate-300">
          / {number}
        </span>
      )}
    </div>
  );
}

function PrimaryLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center justify-center gap-3 rounded-xl bg-ink px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-ink/10 transition-all duration-300 hover:-translate-y-1 hover:bg-brand hover:shadow-xl"
    >
      {children}
      <ArrowUpRight
        size={17}
        className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </Link>
  );
}

function SecondaryLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-ink transition-all duration-300 hover:-translate-y-1 hover:border-brand/50 hover:text-brand"
    >
      {children}
      <ArrowRight
        size={16}
        className="transition-transform duration-300 group-hover:translate-x-1"
      />
    </Link>
  );
}

/* =========================================================
   MAIN ABOUT PAGE
========================================================= */

export default function AboutUs() {
  const reduceMotion = useReducedMotion();

  const reveal = reduceMotion
    ? {
        hidden: { opacity: 1, y: 0 },
        visible: { opacity: 1, y: 0 },
      }
    : revealUp;

  const leftReveal = reduceMotion
    ? {
        hidden: { opacity: 1, x: 0 },
        visible: { opacity: 1, x: 0 },
      }
    : revealLeft;

  const rightReveal = reduceMotion
    ? {
        hidden: { opacity: 1, x: 0 },
        visible: { opacity: 1, x: 0 },
      }
    : revealRight;

  const staggerContainer = reduceMotion
    ? {
        hidden: {},
        visible: {},
      }
    : stagger;

  const viewport = {
    once: true,
    amount: 0.15,
  };

  return (
    <section
      id="about"
      className="relative overflow-hidden bg-surface/40 text-ink"
    >
      {/* =====================================================
          GLOBAL BACKGROUND DECORATION
      ===================================================== */}

      <div className="pointer-events-none absolute -left-48 top-40 h-96 w-96 rounded-full bg-brand/[0.07] blur-3xl" />
      <div className="pointer-events-none absolute -right-48 top-[38%] h-96 w-96 rounded-full bg-ink/[0.05] blur-3xl" />
      <div className="pointer-events-none absolute -left-48 bottom-[15%] h-96 w-96 rounded-full bg-brand/[0.06] blur-3xl" />

      {/* =====================================================
          01. INTRODUCTION
      ===================================================== */}

      <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-20 sm:px-8 sm:pb-24 sm:pt-24 lg:px-10 lg:pb-28 lg:pt-28">
        <div className="grid items-center gap-14 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            variants={leftReveal}
          >
            <SectionLabel number="01">ABOUT CARESYNC</SectionLabel>

            <h1 className="max-w-3xl text-[42px] font-bold leading-[1.1] tracking-[-0.055em] text-ink sm:text-5xl lg:text-[66px]">
              Bringing Better
              <span className="mt-2 block font-medium italic text-brand">
                Healthcare Together.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-sm leading-8 text-slate-600 sm:text-base">
              CareSync is a connected digital healthcare platform designed to
              make specialist discovery, appointment booking, and consultation
              management easier and more accessible.
            </p>

            <p className="mt-4 max-w-xl text-sm leading-8 text-slate-500">
              By bringing patients, medical specialists, clinics, and
              healthcare workflows together, CareSync creates a more organized
              experience for accessing healthcare services.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <PrimaryLink href="/doctors">
                Find a Specialist
              </PrimaryLink>

              <SecondaryLink href="/departments">
                Explore Departments
              </SecondaryLink>
            </div>

            <div className="mt-10 flex items-center gap-4 border-t border-slate-200 pt-6">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <ShieldCheck size={23} />
              </div>

              <p className="max-w-md text-xs leading-6 text-slate-500">
                Designed around specialist discovery, structured scheduling,
                transparent booking, and responsible healthcare technology.
              </p>
            </div>
          </motion.div>

          {/* Ecosystem Visual */}

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            variants={rightReveal}
            className="relative mx-auto w-full max-w-[530px]"
          >
            <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full bg-brand/15 blur-2xl" />
            <div className="absolute -bottom-5 -left-5 h-32 w-32 rounded-full bg-ink/10 blur-2xl" />

            <div className="relative overflow-hidden rounded-[28px] border border-white bg-white p-5 shadow-[0_25px_80px_rgba(25,63,91,0.09)] sm:p-8">
              <div className="flex items-start justify-between border-b border-slate-100 pb-6">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand">
                    THE CARESYNC ECOSYSTEM
                  </span>

                  <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                    Connected Care.
                  </h2>

                  <p className="mt-2 text-xs leading-6 text-slate-500">
                    One platform for a more organized care journey.
                  </p>
                </div>

                <motion.div
                  animate={
                    reduceMotion
                      ? undefined
                      : { rotate: [0, 5, 0, -5, 0] }
                  }
                  transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand"
                >
                  <HeartPulse size={30} />
                </motion.div>
              </div>

              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={viewport}
                className="relative space-y-3 py-7"
              >
                {ecosystemItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <motion.div
                      key={item.number}
                      variants={reveal}
                      className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-surface/40 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:bg-surface hover:shadow-md"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-brand shadow-sm transition-all duration-300 group-hover:bg-brand group-hover:text-white">
                        <Icon size={23} strokeWidth={1.6} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-ink">
                          {item.title}
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          {item.description}
                        </p>
                      </div>

                      <span className="ml-auto text-[10px] font-bold tracking-widest text-slate-300">
                        {item.number}
                      </span>
                    </motion.div>
                  );
                })}
              </motion.div>

              <div className="flex items-center gap-3 rounded-xl bg-ink px-4 py-4 text-white">
                <CheckCircle2 size={20} className="shrink-0 text-brand-accent" />

                <p className="text-xs leading-6 text-slate-200">
                  Bringing essential healthcare workflows together.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-5 -right-5 -z-10 h-28 w-28 rounded-3xl bg-brand/10" />
          </motion.div>
        </div>
      </div>

      {/* =====================================================
          02. MISSION & VISION
      ===================================================== */}

      <div className="relative border-y border-slate-200/80 bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:px-10 lg:py-24">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            variants={leftReveal}
          >
            <SectionLabel number="02">OUR PURPOSE</SectionLabel>

            <h2 className="max-w-md text-3xl font-bold leading-[1.2] tracking-tight text-ink sm:text-4xl">
              Making specialist healthcare more
              <span className="text-brand"> accessible.</span>
            </h2>

            <p className="mt-6 max-w-md text-sm leading-8 text-slate-500">
              Finding the right specialist, understanding consultation fees,
              and coordinating appointments can be challenging. CareSync
              brings these important steps into one connected digital
              experience.
            </p>

            <div className="mt-8 flex items-center gap-3 text-sm font-semibold text-brand">
              <HeartHandshake size={21} />
              Healthcare with better connections.
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            variants={staggerContainer}
            className="grid gap-6 sm:grid-cols-2"
          >
            <motion.div
              variants={reveal}
              className="group rounded-2xl border border-slate-100 bg-surface/40 p-7 transition-all duration-300 hover:-translate-y-2 hover:border-brand/30 hover:shadow-xl hover:shadow-ink/5"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand transition-transform duration-300 group-hover:rotate-6">
                <Target size={25} />
              </div>

              <span className="mt-7 block text-[10px] font-bold uppercase tracking-[0.2em] text-brand">
                OUR MISSION / 01
              </span>

              <h3 className="mt-3 text-2xl font-bold text-ink">
                Our Mission
              </h3>

              <p className="mt-4 text-sm leading-7 text-slate-500">
                To simplify healthcare access by connecting patients with
                verified specialists, organized schedules, transparent
                consultation information, and convenient booking workflows.
              </p>
            </motion.div>

            <motion.div
              variants={reveal}
              className="group rounded-2xl border border-slate-100 bg-surface/40 p-7 transition-all duration-300 hover:-translate-y-2 hover:border-brand/30 hover:shadow-xl hover:shadow-ink/5"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand transition-transform duration-300 group-hover:rotate-6">
                <Activity size={25} />
              </div>

              <span className="mt-7 block text-[10px] font-bold uppercase tracking-[0.2em] text-brand">
                OUR DIRECTION / 02
              </span>

              <h3 className="mt-3 text-2xl font-bold text-ink">
                Our Vision
              </h3>

              <p className="mt-4 text-sm leading-7 text-slate-500">
                To create a more connected digital healthcare environment where
                discovering specialists and managing consultations becomes
                easier, clearer, and more accessible.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* =====================================================
          03. HOW CARESYNC WORKS
      ===================================================== */}

      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewport}
          variants={reveal}
          className="mb-12 flex flex-col justify-between gap-5 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <SectionLabel number="03">THE BOOKING JOURNEY</SectionLabel>

            <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              Better Care,
              <span className="block font-medium italic text-brand">
                Four Simple Steps.
              </span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-8 text-slate-500">
            CareSync organizes the essential steps of a healthcare appointment
            into a clear and convenient journey.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewport}
          variants={staggerContainer}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                variants={reveal}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-brand/40 hover:shadow-xl hover:shadow-ink/5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand transition-all duration-300 group-hover:bg-brand group-hover:text-white">
                    <Icon size={23} />
                  </div>

                  <span className="text-3xl font-light text-slate-200">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-8 text-lg font-bold text-ink">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {step.description}
                </p>

                <div className="mt-7 h-1 w-10 rounded-full bg-brand transition-all duration-500 group-hover:w-full" />
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* =====================================================
          04. PLATFORM FEATURES
          Same CareSync palette, dark navy variation
      ===================================================== */}

      <div className="relative overflow-hidden bg-ink py-20 text-white sm:py-24 lg:py-28">
        <div className="pointer-events-none absolute -right-32 -top-40 h-96 w-96 rounded-full bg-brand/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-brand-accent/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            variants={reveal}
            className="mb-14 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
          >
            <div className="max-w-2xl">
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-9 bg-brand-accent" />
                <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-brand-accent">
                  WHAT WE BRING TOGETHER
                </span>
              </div>

              <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                One Platform.
                <span className="block font-medium italic text-brand-accent">
                  Essential Care Tools.
                </span>
              </h2>
            </div>

            <p className="max-w-md text-sm leading-8 text-slate-300">
              From specialist discovery to consultation management, CareSync
              connects the important parts of the healthcare booking journey.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            variants={staggerContainer}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.number}
                  variants={reveal}
                  className="group rounded-2xl border border-white/10 bg-white/[0.045] p-7 transition-all duration-300 hover:-translate-y-2 hover:border-brand-accent/40 hover:bg-white/[0.09] hover:shadow-xl hover:shadow-black/10"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-accent/10 text-brand-accent transition-all duration-300 group-hover:rotate-6 group-hover:bg-brand-accent group-hover:text-ink">
                      <Icon size={24} strokeWidth={1.6} />
                    </div>

                    <span className="text-2xl font-light text-white/20">
                      {feature.number}
                    </span>
                  </div>

                  <span className="mt-7 block text-[9px] font-bold uppercase tracking-[0.18em] text-brand-accent">
                    {feature.label}
                  </span>

                  <h3 className="mt-3 text-lg font-bold text-white">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    {feature.description}
                  </p>

                  <div className="mt-6 h-px w-10 bg-brand-accent/60 transition-all duration-500 group-hover:w-full" />
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* =====================================================
          05. CLINICAL STANDARDS
      ===================================================== */}

      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            variants={leftReveal}
          >
            <SectionLabel number="04">OUR STANDARDS</SectionLabel>

            <h2 className="max-w-md text-3xl font-bold leading-[1.2] tracking-tight text-ink sm:text-4xl">
              Built around responsible
              <span className="text-brand"> healthcare experiences.</span>
            </h2>

            <p className="mt-6 max-w-md text-sm leading-8 text-slate-500">
              CareSync focuses on structured workflows, specialist profile
              review, organized appointments, secure access, and responsible
              healthcare technology.
            </p>

            <div className="mt-9 rounded-2xl border border-brand/15 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <div className="flex items-center gap-3">
                <ShieldCheck size={23} className="text-brand" />
                <span className="text-sm font-bold text-ink">
                  Built on trust and transparency
                </span>
              </div>

              <p className="mt-3 text-xs leading-6 text-slate-500">
                Our platform principles guide how healthcare discovery,
                scheduling, and digital services are organized.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            variants={staggerContainer}
            className="grid gap-x-8 gap-y-9 sm:grid-cols-2"
          >
            {standards.map((standard) => {
              const Icon = standard.icon;

              return (
                <motion.div
                  key={standard.number}
                  variants={reveal}
                  className="group border-b border-slate-200 pb-7"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-brand group-hover:text-white">
                      <Icon size={22} />
                    </div>

                    <span className="text-[10px] font-bold tracking-widest text-slate-300">
                      STANDARD / {standard.number}
                    </span>
                  </div>

                  <h3 className="mt-6 text-base font-bold text-ink">
                    {standard.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {standard.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* =====================================================
          06. WHO WE SERVE
      ===================================================== */}

      <div className="border-y border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            variants={reveal}
            className="mb-14 max-w-2xl"
          >
            <SectionLabel number="05">WHO WE SERVE</SectionLabel>

            <h2 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">
              Supporting Patients
              <span className="block font-medium italic text-brand">
                and Medical Specialists.
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-8 text-slate-500">
              CareSync brings two important sides of the healthcare journey
              together through connected digital tools and organized workflows.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            variants={staggerContainer}
            className="grid gap-7 md:grid-cols-2"
          >
            {/* Patients */}

            <motion.div
              variants={reveal}
              className="group overflow-hidden rounded-3xl border border-slate-200 bg-surface/40 p-7 transition-all duration-300 hover:-translate-y-2 hover:border-brand/30 hover:shadow-xl hover:shadow-ink/5 sm:p-9"
            >
              <div className="flex items-center gap-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand transition-transform duration-300 group-hover:scale-105">
                  <Users size={27} />
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand">
                    FOR PATIENTS
                  </span>

                  <h3 className="mt-1 text-xl font-bold text-ink">
                    Take control of your care journey.
                  </h3>
                </div>
              </div>

              <p className="mt-7 text-sm leading-8 text-slate-500">
                Discover specialists, compare consultation options, book
                available slots, and keep track of appointments through your
                patient dashboard.
              </p>

              <ul className="mt-7 space-y-4">
                {patientBenefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-3 text-sm text-slate-600"
                  >
                    <CheckCircle2
                      size={17}
                      className="mt-0.5 shrink-0 text-brand"
                    />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/doctors"
                className="group/link mt-9 inline-flex items-center gap-3 text-sm font-bold text-ink transition-colors hover:text-brand"
              >
                Find a Specialist
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover/link:translate-x-1"
                />
              </Link>
            </motion.div>

            {/* Specialists */}

            <motion.div
              variants={reveal}
              className="group overflow-hidden rounded-3xl border border-slate-200 bg-surface/40 p-7 transition-all duration-300 hover:-translate-y-2 hover:border-brand/30 hover:shadow-xl hover:shadow-ink/5 sm:p-9"
            >
              <div className="flex items-center gap-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-ink/10 text-ink transition-transform duration-300 group-hover:scale-105">
                  <Stethoscope size={27} />
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand">
                    FOR SPECIALISTS
                  </span>

                  <h3 className="mt-1 text-xl font-bold text-ink">
                    Organize your consultation workflow.
                  </h3>
                </div>
              </div>

              <p className="mt-7 text-sm leading-8 text-slate-500">
                Specialists can manage professional profiles, organize
                consultation availability, and review upcoming patient
                appointments through their dashboard.
              </p>

              <ul className="mt-7 space-y-4">
                {specialistBenefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-3 text-sm text-slate-600"
                  >
                    <CheckCircle2
                      size={17}
                      className="mt-0.5 shrink-0 text-brand"
                    />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/#contact"
                className="group/link mt-9 inline-flex items-center gap-3 text-sm font-bold text-ink transition-colors hover:text-brand"
              >
                Contact Our Team
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover/link:translate-x-1"
                />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* =====================================================
          07. CLINICS & HEALTHCARE NETWORK
      ===================================================== */}

      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            variants={leftReveal}
          >
            <SectionLabel number="06">
              CONNECTED HEALTHCARE NETWORK
            </SectionLabel>

            <h2 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
              Connecting care beyond
              <span className="block font-medium italic text-brand">
                a single appointment.
              </span>
            </h2>

            <p className="mt-6 text-sm leading-8 text-slate-500">
              CareSync is designed to connect patients with medical specialists,
              private clinics, and diagnostic service providers through an
              organized digital booking ecosystem.
            </p>

            <p className="mt-4 text-sm leading-8 text-slate-500">
              The platform provides a foundation for healthcare providers to
              manage professional information, consultation availability, and
              patient booking workflows in one place.
            </p>

            <Link
              href="/departments"
              className="group mt-8 inline-flex items-center gap-3 text-sm font-bold text-ink transition-colors hover:text-brand"
            >
              Explore Medical Departments
              <ArrowUpRight
                size={17}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            variants={rightReveal}
            className="relative"
          >
            <div className="absolute -inset-3 rounded-[32px] bg-brand/10 blur-xl" />

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={viewport}
              className="relative grid gap-4 sm:grid-cols-2"
            >
              {[
                {
                  icon: Stethoscope,
                  title: "Medical Specialists",
                  description:
                    "Professional profiles, specialties, availability, and consultation information.",
                },
                {
                  icon: Building2,
                  title: "Private Clinics",
                  description:
                    "A connected environment for clinic-related consultation services and booking workflows.",
                },
                {
                  icon: Hospital,
                  title: "Diagnostic Centers",
                  description:
                    "Designed to support a more connected healthcare service discovery experience.",
                },
                {
                  icon: Workflow,
                  title: "Digital Workflows",
                  description:
                    "Structured booking, scheduling, and consultation management experiences.",
                },
              ].map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.title}
                    variants={reveal}
                    className={`group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-brand/30 hover:shadow-xl ${
                      index % 2 === 1 ? "sm:translate-y-8" : ""
                    }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand transition-all duration-300 group-hover:bg-brand group-hover:text-white">
                      <Icon size={25} />
                    </div>

                    <h3 className="mt-6 text-base font-bold text-ink">
                      {item.title}
                    </h3>

                    <p className="mt-3 text-xs leading-6 text-slate-500">
                      {item.description}
                    </p>
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* =====================================================
          08. RESPONSIBLE AI
      ===================================================== */}

      <div className="relative bg-surface/40 py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            variants={reveal}
            className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-white p-7 shadow-[0_20px_70px_rgba(25,63,91,0.07)] sm:p-10 lg:p-14"
          >
            <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand/10 blur-3xl" />

            <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_auto] lg:gap-16">
              <div className="max-w-3xl">
                <div className="flex items-center gap-3">
                  <Sparkles size={21} className="text-brand" />

                  <span className="text-[10px] font-bold uppercase tracking-[0.23em] text-brand">
                    RESPONSIBLE AI ASSISTANCE
                  </span>
                </div>

                <h2 className="mt-6 text-2xl font-bold leading-[1.25] tracking-tight text-ink sm:text-3xl lg:text-4xl">
                  Technology can guide your next step.
                  <span className="mt-2 block font-medium italic text-brand">
                    Medical professionals guide your care.
                  </span>
                </h2>

                <p className="mt-5 max-w-2xl text-sm leading-8 text-slate-500">
                  The CareSync AI Health Assistant helps users explore initial
                  health guidance and relevant medical departments based on
                  their questions. It is not a diagnostic tool and does not
                  replace professional medical advice.
                </p>

                <PrimaryLink href="/ai-assistant">
                  Explore AI Assistant
                </PrimaryLink>
              </div>

              <motion.div
                animate={
                  reduceMotion
                    ? undefined
                    : {
                        y: [0, -9, 0],
                        rotate: [0, 2, 0],
                      }
                }
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="mx-auto flex h-28 w-28 items-center justify-center rounded-[28px] bg-gradient-to-br from-brand to-ink text-white shadow-xl shadow-ink/20 lg:h-36 lg:w-36"
              >
                <HeartPulse size={58} strokeWidth={1.3} />
              </motion.div>
            </div>

            <div className="relative mt-9 flex items-start gap-3 border-t border-slate-100 pt-6">
              <ShieldCheck
                size={19}
                className="mt-0.5 shrink-0 text-brand"
              />

              <p className="text-xs leading-6 text-slate-500">
                AI-generated guidance is informational only. Always consult a
                qualified healthcare professional for diagnosis and treatment.
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* =====================================================
          09. FINAL CTA
      ===================================================== */}

      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewport}
          variants={reveal}
          className="relative overflow-hidden rounded-[30px] bg-ink px-7 py-16 text-center shadow-xl shadow-ink/10 sm:px-12 sm:py-20"
        >
          <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-8 -top-16 h-48 w-48 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 -left-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute left-1/2 top-0 h-60 w-96 -translate-x-1/2 rounded-full bg-brand/20 blur-3xl" />

          <div className="relative mx-auto max-w-3xl">
            <motion.div
              animate={
                reduceMotion
                  ? undefined
                  : {
                      y: [0, -5, 0],
                    }
              }
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-accent/15 text-brand-accent"
            >
              <HeartPulse size={25} />
            </motion.div>

            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-brand-accent">
              YOUR HEALTHCARE JOURNEY
            </span>

            <h2 className="mt-6 text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-5xl">
              Better connections begin
              <span className="mt-2 block font-medium italic text-brand-accent">
                with the right care.
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-slate-300 sm:text-base">
              Discover available medical specialists and explore a more
              organized way to manage your healthcare appointments with
              CareSync.
            </p>

            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <Link
                href="/doctors"
                className="group inline-flex items-center gap-3 rounded-xl bg-brand-accent px-7 py-4 text-sm font-bold text-ink transition-all duration-300 hover:-translate-y-1 hover:bg-brand-accent hover:shadow-lg"
              >
                Find a Specialist
                <ArrowUpRight
                  size={17}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>

              <Link
                href="/departments"
                className="group inline-flex items-center gap-3 rounded-xl border border-white/20 px-6 py-4 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:border-brand-accent hover:text-brand-accent"
              >
                Explore Departments
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}