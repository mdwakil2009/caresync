"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  HeartHandshake,
  HeartPulse,
  MonitorPlay,
  Search,
  ShieldCheck,
  Stethoscope,
  Target,
  Users,
  Video,
  Wallet,
} from "lucide-react";

const platformFeatures = [
  {
    number: "01",
    icon: Search,
    title: "Find the Right Specialist",
    description:
      "Explore medical specialists by department, location, and consultation fee.",
    detail: "SPECIALIST DISCOVERY",
  },
  {
    number: "02",
    icon: CalendarCheck,
    title: "Book with Confidence",
    description:
      "Check available consultation slots and schedule appointments through a structured booking process.",
    detail: "SMART SCHEDULING",
  },
  {
    number: "03",
    icon: Video,
    title: "Flexible Consultations",
    description:
      "Choose from available online and in-person consultation options.",
    detail: "CONSULTATION OPTIONS",
  },
  {
    number: "04",
    icon: HeartPulse,
    title: "AI Health Assistance",
    description:
      "Get initial health guidance and relevant department suggestions with clear medical safety boundaries.",
    detail: "RESPONSIBLE AI",
  },
];

const standards = [
  {
    icon: ShieldCheck,
    number: "01",
    title: "Specialist Verification",
    description:
      "Doctor profiles go through an administrative verification process before being approved on the platform.",
  },
  {
    icon: CalendarCheck,
    number: "02",
    title: "Reliable Scheduling",
    description:
      "Structured availability and booking workflows help reduce scheduling conflicts and double bookings.",
  },
  {
    icon: Wallet,
    number: "03",
    title: "Payment Transparency",
    description:
      "Consultation fees and payment status are organized throughout the appointment journey.",
  },
  {
    icon: HeartHandshake,
    number: "04",
    title: "Responsible AI Guidance",
    description:
      "AI assistance supports initial guidance but does not replace diagnosis or professional medical advice.",
  },
];

const patientBenefits = [
  "Discover specialists by department and location",
  "Review consultation fees and available slots",
  "Book online or in-person consultations",
  "Track appointment and payment status",
];

const specialistBenefits = [
  "Maintain a professional specialist profile",
  "Create and manage consultation slots",
  "Review upcoming patient appointments",
  "Monitor appointment activity and earnings",
];

const revealUp = {
  hidden: {
    opacity: 0,
    y: 35,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.13,
    },
  },
};

export default function AboutUs() {
  const reduceMotion = useReducedMotion();

  const animationProps = reduceMotion
    ? {
        initial: false as const,
        whileInView: undefined,
      }
    : {
        initial: "hidden" as const,
        whileInView: "visible" as const,
      };

  const reveal = reduceMotion
    ? {
        hidden: { opacity: 1, y: 0 },
        visible: { opacity: 1, y: 0 },
      }
    : revealUp;

  const stagger = reduceMotion
    ? {
        hidden: {},
        visible: {},
      }
    : staggerContainer;

  return (
    <section
      id="about"
      className="relative overflow-hidden py-24 sm:py-28 lg:py-36"
    >
      {/* ==========================================
          01. INTRODUCTION
      ========================================== */}

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid items-center gap-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-20">
          <motion.div
            {...animationProps}
            viewport={{ once: true, amount: 0.2 }}
            variants={reveal}
          >
            <div className="mb-8 flex items-center gap-4">
              <span className="h-px w-10 bg-[#378A88]" />

              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#378A88]">
                About CareSync
              </span>

              <span className="text-[10px] tracking-[0.2em] text-slate-300">
                / 01
              </span>
            </div>

            <h2 className="max-w-3xl text-[42px] font-semibold leading-[1.08] tracking-[-0.055em] text-[#193F5B] sm:text-5xl lg:text-[70px]">
              Bringing Better
              <span className="mt-2 block font-normal italic text-[#378A88]">
                Healthcare Together.
              </span>
            </h2>

            <p className="mt-8 max-w-xl text-sm leading-8 text-slate-500 sm:text-base">
              CareSync is a connected digital healthcare platform that makes it
              easier to discover verified medical specialists, explore
              consultation options, and manage appointments in one organized
              experience.
            </p>

            <p className="mt-4 max-w-xl text-sm leading-8 text-slate-500 sm:text-base">
              We bring patients and healthcare professionals together through
              accessible specialist discovery, structured scheduling, secure
              payment workflows, and responsible AI-powered initial guidance.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-5">
              <Link
                href="/doctors"
                className="group inline-flex items-center gap-4 border border-[#193F5B] px-6 py-4 text-sm font-semibold text-[#193F5B] transition-all duration-300 hover:border-[#378A88] hover:text-[#378A88]"
              >
                Explore Specialists
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/departments"
                className="group inline-flex items-center gap-3 text-sm font-semibold text-[#193F5B] transition-colors duration-300 hover:text-[#378A88]"
              >
                Browse Departments
                <ArrowRight
                  size={17}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </div>

            <div className="mt-12 flex max-w-xl items-center gap-4 border-t border-slate-200 pt-6">
              <ShieldCheck
                size={20}
                strokeWidth={1.5}
                className="shrink-0 text-[#378A88]"
              />

              <p className="text-xs leading-6 text-slate-500">
                Connecting specialist discovery, appointment scheduling, and
                essential healthcare workflows.
              </p>
            </div>
          </motion.div>

          {/* ECOSYSTEM VISUAL */}

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: 35 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: reduceMotion ? 0 : 0.9,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative mx-auto w-full max-w-[510px]"
          >
            <div className="relative border border-slate-200 px-6 py-8 sm:px-10 sm:py-10">
              <span className="absolute -right-px -top-px h-14 w-14 border-r-2 border-t-2 border-[#378A88]" />
              <span className="absolute -bottom-px -left-px h-14 w-14 border-b-2 border-l-2 border-[#378A88]" />

              <div className="flex items-start justify-between border-b border-slate-200 pb-7">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#378A88]">
                    The CareSync Ecosystem
                  </span>

                  <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#193F5B]">
                    Connected Care.
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-slate-500">
                    Different needs. One connected experience.
                  </p>
                </div>

                <motion.div
                  animate={
                    reduceMotion ? undefined : { rotate: [0, 5, 0, -5, 0] }
                  }
                  transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="flex h-14 w-14 shrink-0 items-center justify-center border border-slate-200 text-[#378A88]"
                >
                  <HeartPulse size={27} strokeWidth={1.4} />
                </motion.div>
              </div>

              <div className="relative py-10">
                <div className="absolute bottom-12 left-[27px] top-12 w-px bg-slate-200" />

                <div className="space-y-9">
                  {[
                    {
                      icon: Users,
                      title: "Patients",
                      description: "Discover and book medical specialists.",
                    },
                    {
                      icon: Stethoscope,
                      title: "Specialists",
                      description: "Manage schedules and patient appointments.",
                    },
                    {
                      icon: MonitorPlay,
                      title: "Consultations",
                      description: "Explore online and in-person care options.",
                    },
                  ].map((item, index) => {
                    const Icon = item.icon;

                    return (
                      <motion.div
                        key={item.title}
                        initial={reduceMotion ? false : { opacity: 0, x: 18 }}
                        whileInView={
                          reduceMotion ? undefined : { opacity: 1, x: 0 }
                        }
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.65,
                          delay: reduceMotion ? 0 : index * 0.16,
                        }}
                        className="group relative flex items-center gap-5"
                      >
                        <div className="z-10 flex h-14 w-14 shrink-0 items-center justify-center border border-slate-200 text-[#378A88] transition-all duration-300 group-hover:border-[#378A88] group-hover:-translate-y-1">
                          <Icon size={24} strokeWidth={1.5} />
                        </div>

                        <div>
                          <h4 className="text-sm font-semibold text-[#193F5B]">
                            {item.title}
                          </h4>

                          <p className="mt-1 text-xs leading-6 text-slate-500">
                            {item.description}
                          </p>
                        </div>

                        <span className="ml-auto text-[10px] tracking-widest text-slate-300">
                          0{index + 1}
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3 border-t border-slate-200 pt-6">
                <CheckCircle2 size={18} className="shrink-0 text-[#378A88]" />

                <p className="text-xs leading-6 text-slate-500">
                  Bringing essential healthcare workflows together.
                </p>
              </div>
            </div>

            <span className="absolute -bottom-5 -right-5 -z-10 h-28 w-28 border-b border-r border-[#378A88]/40" />
          </motion.div>
        </div>
      </div>

      {/* ==========================================
          02. MISSION & VISION
      ========================================== */}

      <div className="mx-auto mt-32 max-w-7xl px-5 sm:mt-40 sm:px-8 lg:px-10">
        <motion.div
          {...animationProps}
          variants={reveal}
          viewport={{ once: true, amount: 0.2 }}
          className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24"
        >
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#378A88]" />

              <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#378A88]">
                Why CareSync Exists
              </span>
            </div>

            <h3 className="mt-7 max-w-md text-3xl font-semibold leading-[1.2] tracking-[-0.04em] text-[#193F5B] sm:text-4xl">
              Making access to specialist care more straightforward.
            </h3>

            <p className="mt-6 max-w-md text-sm leading-8 text-slate-500">
              Finding the right specialist, understanding consultation fees, and
              coordinating appointments can be difficult. CareSync brings these
              essential steps into one connected platform.
            </p>

            <div className="mt-8 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#378A88]">
              <HeartPulse size={18} />A more connected care experience
            </div>
          </div>

          <div className="grid gap-12 sm:grid-cols-2">
            <motion.div
              variants={reveal}
              className="group border-l border-slate-200 pl-7 transition-colors duration-300 hover:border-[#378A88]"
            >
              <div className="flex h-12 w-12 items-center justify-center border border-slate-200 text-[#378A88] transition-all duration-300 group-hover:border-[#378A88] group-hover:-translate-y-1">
                <Target size={24} strokeWidth={1.4} />
              </div>

              <span className="mt-7 block text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                Our Purpose / 01
              </span>

              <h4 className="mt-3 text-2xl font-semibold text-[#193F5B]">
                Our Mission
              </h4>

              <p className="mt-5 text-sm leading-8 text-slate-500">
                To simplify healthcare access by connecting patients with
                verified specialists, organized schedules, transparent
                consultation information, and convenient booking workflows.
              </p>
            </motion.div>

            <motion.div
              variants={reveal}
              className="group border-l border-slate-200 pl-7 transition-colors duration-300 hover:border-[#378A88]"
            >
              <div className="flex h-12 w-12 items-center justify-center border border-slate-200 text-[#378A88] transition-all duration-300 group-hover:border-[#378A88] group-hover:-translate-y-1">
                <Activity size={24} strokeWidth={1.4} />
              </div>

              <span className="mt-7 block text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                Our Direction / 02
              </span>

              <h4 className="mt-3 text-2xl font-semibold text-[#193F5B]">
                Our Vision
              </h4>

              <p className="mt-5 text-sm leading-8 text-slate-500">
                To build a more connected digital healthcare experience where
                discovering specialists and managing consultations becomes
                easier and more accessible.
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* ==========================================
          03. PLATFORM FEATURES
      ========================================== */}

      <div className="mx-auto mt-32 max-w-7xl px-5 sm:mt-40 sm:px-8 lg:px-10">
        <motion.div
          {...animationProps}
          variants={reveal}
          viewport={{ once: true }}
          className="mb-16 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#378A88]" />

              <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#378A88]">
                What We Bring Together
              </span>
            </div>

            <h3 className="mt-6 text-3xl font-semibold leading-tight tracking-[-0.04em] text-[#193F5B] sm:text-4xl lg:text-5xl">
              One Platform.
              <span className="block font-normal italic text-[#378A88]">
                Essential Care Tools.
              </span>
            </h3>
          </div>

          <p className="max-w-md text-sm leading-8 text-slate-500">
            From specialist discovery to consultation management, CareSync
            connects the important parts of the healthcare booking journey.
          </p>
        </motion.div>

        <motion.div
          {...animationProps}
          variants={stagger}
          viewport={{ once: true, amount: 0.12 }}
          className="grid gap-x-9 gap-y-12 sm:grid-cols-2 lg:grid-cols-4"
        >
          {platformFeatures.map((feature) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.number}
                variants={reveal}
                className="group relative border-t border-slate-200 pt-7"
              >
                <div className="flex items-center justify-between">
                  <motion.div
                    whileHover={reduceMotion ? undefined : { y: -5 }}
                    transition={{ duration: 0.25 }}
                    className="text-[#378A88]"
                  >
                    <Icon size={29} strokeWidth={1.4} />
                  </motion.div>

                  <span className="text-2xl font-light tracking-tight text-slate-300">
                    {feature.number}
                  </span>
                </div>

                <span className="mt-8 block text-[9px] font-bold uppercase tracking-[0.19em] text-[#378A88]">
                  {feature.detail}
                </span>

                <h4 className="mt-3 text-lg font-semibold leading-snug text-[#193F5B]">
                  {feature.title}
                </h4>

                <p className="mt-4 text-sm leading-7 text-slate-500">
                  {feature.description}
                </p>

                <div className="mt-7 h-px w-9 bg-[#378A88] transition-all duration-500 group-hover:w-full" />
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* ==========================================
          04. CORE STANDARDS
      ========================================== */}

      <div className="mx-auto mt-32 max-w-7xl px-5 sm:mt-40 sm:px-8 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <motion.div
            {...animationProps}
            variants={reveal}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#378A88]" />

              <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#378A88]">
                Our Standards
              </span>
            </div>

            <h3 className="mt-7 max-w-md text-3xl font-semibold leading-[1.2] tracking-[-0.04em] text-[#193F5B] sm:text-4xl">
              Built around responsible healthcare experiences.
            </h3>

            <p className="mt-6 max-w-md text-sm leading-8 text-slate-500">
              CareSync focuses on structured workflows, verified specialist
              profiles, organized appointments, and responsible technology.
              These principles guide the platform experience.
            </p>

            <div className="mt-9 flex items-center gap-3">
              <ShieldCheck
                size={20}
                strokeWidth={1.5}
                className="text-[#378A88]"
              />

              <span className="text-xs font-semibold text-[#193F5B]">
                Our platform principles
              </span>
            </div>
          </motion.div>

          <motion.div
            {...animationProps}
            variants={stagger}
            viewport={{ once: true, amount: 0.1 }}
            className="grid gap-x-10 gap-y-10 sm:grid-cols-2"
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
                    <Icon
                      size={26}
                      strokeWidth={1.4}
                      className="text-[#378A88] transition-transform duration-300 group-hover:-translate-y-1"
                    />

                    <span className="text-[10px] font-bold tracking-[0.2em] text-slate-300">
                      STANDARD / {standard.number}
                    </span>
                  </div>

                  <h4 className="mt-6 text-base font-semibold text-[#193F5B]">
                    {standard.title}
                  </h4>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {standard.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* ==========================================
          05. WHO WE SERVE
      ========================================== */}

      <div className="mx-auto mt-32 max-w-7xl px-5 sm:mt-40 sm:px-8 lg:px-10">
        <motion.div
          {...animationProps}
          variants={reveal}
          viewport={{ once: true }}
          className="mb-16 max-w-2xl"
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#378A88]" />

            <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#378A88]">
              Designed for Both Sides of Care
            </span>
          </div>

          <h3 className="mt-7 text-3xl font-semibold leading-tight tracking-[-0.04em] text-[#193F5B] sm:text-4xl lg:text-5xl">
            Supporting Patients
            <span className="block font-normal italic text-[#378A88]">
              and Specialists.
            </span>
          </h3>
        </motion.div>

        <div className="grid gap-14 md:grid-cols-2 md:gap-16">
          {/* PATIENTS */}

          <motion.div
            {...animationProps}
            variants={reveal}
            viewport={{ once: true }}
            className="border-t-2 border-[#378A88] pt-8"
          >
            <div className="flex items-center gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-slate-200 text-[#378A88]">
                <Users size={25} strokeWidth={1.4} />
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#378A88]">
                  For Patients
                </span>

                <h4 className="mt-2 text-xl font-semibold text-[#193F5B]">
                  Take control of your care journey.
                </h4>
              </div>
            </div>

            <p className="mt-7 max-w-lg text-sm leading-8 text-slate-500">
              Discover specialists, compare consultation options, book available
              slots, and keep track of appointments through your patient
              dashboard.
            </p>

            <ul className="mt-8 space-y-5">
              {patientBenefits.map((benefit, index) => (
                <motion.li
                  key={benefit}
                  initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                  whileInView={reduceMotion ? undefined : { opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.45,
                    delay: reduceMotion ? 0 : index * 0.09,
                  }}
                  className="flex items-start gap-4 text-sm text-slate-600"
                >
                  <CheckCircle2
                    size={17}
                    className="mt-0.5 shrink-0 text-[#378A88]"
                  />

                  <span>{benefit}</span>
                </motion.li>
              ))}
            </ul>

            <Link
              href="/doctors"
              className="group mt-9 inline-flex items-center gap-3 text-sm font-semibold text-[#193F5B] transition-colors hover:text-[#378A88]"
            >
              Find a Specialist
              <ArrowRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </motion.div>

          {/* SPECIALISTS */}

          <motion.div
            {...animationProps}
            variants={reveal}
            viewport={{ once: true }}
            className="border-t-2 border-[#193F5B] pt-8"
          >
            <div className="flex items-center gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-slate-200 text-[#193F5B]">
                <Stethoscope size={25} strokeWidth={1.4} />
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#378A88]">
                  For Specialists
                </span>

                <h4 className="mt-2 text-xl font-semibold text-[#193F5B]">
                  Organize your consultation workflow.
                </h4>
              </div>
            </div>

            <p className="mt-7 max-w-lg text-sm leading-8 text-slate-500">
              Specialists can manage their professional profiles, organize
              consultation availability, and review upcoming patient
              appointments.
            </p>

            <ul className="mt-8 space-y-5">
              {specialistBenefits.map((benefit, index) => (
                <motion.li
                  key={benefit}
                  initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                  whileInView={reduceMotion ? undefined : { opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.45,
                    delay: reduceMotion ? 0 : index * 0.09,
                  }}
                  className="flex items-start gap-4 text-sm text-slate-600"
                >
                  <CheckCircle2
                    size={17}
                    className="mt-0.5 shrink-0 text-[#378A88]"
                  />

                  <span>{benefit}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>

      {/* ==========================================
          06. RESPONSIBLE AI
      ========================================== */}

      <div className="mx-auto mt-32 max-w-7xl px-5 sm:mt-40 sm:px-8 lg:px-10">
        <motion.div
          {...animationProps}
          variants={reveal}
          viewport={{ once: true }}
          className="relative border-y border-slate-200 py-12 sm:py-16"
        >
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto] lg:gap-16">
            <div className="max-w-3xl">
              <div className="flex items-center gap-3">
                <HeartPulse
                  size={22}
                  strokeWidth={1.5}
                  className="text-[#378A88]"
                />

                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#378A88]">
                  Responsible AI Assistance
                </span>
              </div>

              <h3 className="mt-7 text-2xl font-semibold leading-[1.25] tracking-[-0.035em] text-[#193F5B] sm:text-3xl lg:text-4xl">
                Technology can guide your next step.
                <span className="block font-normal italic text-[#378A88]">
                  Medical professionals guide your care.
                </span>
              </h3>

              <p className="mt-6 max-w-2xl text-sm leading-8 text-slate-500">
                The CareSync AI Health Assistant provides initial guidance and
                helps users explore relevant medical departments. It is not a
                diagnostic tool and does not replace advice from a qualified
                healthcare professional.
              </p>

              <Link
                href="/ai-assistant"
                className="group mt-8 inline-flex items-center gap-3 text-sm font-semibold text-[#193F5B] transition-colors hover:text-[#378A88]"
              >
                Explore AI Assistant
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                />
              </Link>
            </div>

            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="mx-auto flex h-24 w-24 items-center justify-center border border-slate-200 text-[#378A88] lg:h-32 lg:w-32"
            >
              <ShieldCheck size={48} strokeWidth={1.1} />
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* ==========================================
          07. FINAL CALL TO ACTION
      ========================================== */}

      <div className="mx-auto mt-28 max-w-7xl px-5 sm:mt-36 sm:px-8 lg:px-10">
        <motion.div
          {...animationProps}
          variants={reveal}
          viewport={{ once: true }}
          className="relative overflow-hidden border border-slate-200 px-7 py-16 text-center sm:px-12 sm:py-20"
        >
          {/* Decorative outlines */}

          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-slate-200/80" />

          <div className="pointer-events-none absolute -right-10 -top-14 h-44 w-44 rounded-full border border-slate-200/80" />

          <div className="pointer-events-none absolute -bottom-20 -left-20 h-56 w-56 rounded-full border border-slate-200/80" />

          <div className="relative mx-auto max-w-3xl">
            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#378A88]">
              Your Healthcare Journey
            </span>

            <h3 className="mt-7 text-3xl font-semibold leading-[1.15] tracking-[-0.045em] text-[#193F5B] sm:text-4xl lg:text-5xl">
              Better connections begin
              <span className="block mt-2 font-normal italic text-[#378A88]">
                with the right care.
              </span>
            </h3>

            <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-slate-500 sm:text-base">
              Explore available specialists and discover a more organized way to
              manage your healthcare appointments.
            </p>

            <div className="mt-10 flex flex-wrap justify-center gap-5">
              <Link
                href="/doctors"
                className="group inline-flex items-center gap-4 border border-[#193F5B] px-7 py-4 text-sm font-semibold text-[#193F5B] transition-all duration-300 hover:border-[#378A88] hover:text-[#378A88]"
              >
                Find a Specialist
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/#departments"
                className="group inline-flex items-center gap-3 px-5 py-4 text-sm font-semibold text-[#193F5B] transition-colors duration-300 hover:text-[#378A88]"
              >
                Explore Departments
                <ArrowRight
                  size={17}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
