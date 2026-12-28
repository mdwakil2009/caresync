
"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Search,
  CalendarDays,
  CreditCard,
  Video,
  ArrowRight,
  ShieldCheck,
  BadgeCheck,
  MapPin,
  Stethoscope,
  Clock3,
  CheckCircle2,
  LockKeyhole,
  BellRing,
  FileCheck2,
} from "lucide-react";

const steps = [
  {
    number: "01",
    label: "DISCOVER",
    title: "Find a Doctor",
    description:
      "Discover verified medical specialists and find the right healthcare professional for your needs.",
    detail: "Explore Medical Specialists",
    icon: Search,
    features: [
      { icon: Stethoscope, text: "Browse Specialties" },
      { icon: BadgeCheck, text: "Verified Doctors" },
      { icon: MapPin, text: "Location & Fees" },
    ],
  },
  {
    number: "02",
    label: "SCHEDULE",
    title: "Pick a Slot",
    description:
      "Select your preferred consultation date, available time, and the appointment mode that suits you.",
    detail: "Choose Your Appointment",
    icon: CalendarDays,
    features: [
      { icon: CalendarDays, text: "Choose Date" },
      { icon: Clock3, text: "Available Time Slots" },
      { icon: Video, text: "Online or In-Person" },
    ],
  },
  {
    number: "03",
    label: "CONFIRM",
    title: "Instant Payment",
    description:
      "Complete your appointment booking through a secure payment process and receive confirmation.",
    detail: "Secure Booking & Payment",
    icon: CreditCard,
    features: [
      { icon: LockKeyhole, text: "Secure Payment" },
      { icon: FileCheck2, text: "Payment Verification" },
      { icon: BellRing, text: "Booking Confirmation" },
    ],
  },
  {
    number: "04",
    label: "CONSULT",
    title: "Get Consultation",
    description:
      "Connect with your selected specialist online or visit the clinic for professional medical care.",
    detail: "Connect With Your Doctor",
    icon: Video,
    features: [
      { icon: Video, text: "Online Consultation" },
      { icon: Stethoscope, text: "Expert Medical Care" },
      { icon: CheckCircle2, text: "Track Appointment" },
    ],
  },
];

const revealVariants = {
  hidden: {
    opacity: 0,
    y: 30,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.14,
    },
  },
};

export default function HowItWorks() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section   id="how-it-works" className="relative isolate overflow-hidden bg-white pb-14 pt-8 sm:pb-16 sm:pt-10 lg:pb-20 lg:pt-12">
      {/* Background Decorations */}
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-blue-50/80 blur-[100px]" />

      <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-sky-50/70 blur-[110px]" />

      <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full border border-blue-100/50" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* Section Heading */}
        <motion.div
          variants={revealVariants}
          initial={shouldReduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="mx-auto mb-12 max-w-2xl text-center sm:mb-14"
        >
          {/* Eyebrow */}
          <div className="mb-4 inline-flex items-center gap-2.5">
            <span className="h-px w-7 bg-[#3978ED]" />

            <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#3978ED]">
              Your Journey With CareSync
            </span>

            <span className="h-px w-7 bg-[#3978ED]" />
          </div>

          {/* Heading */}
          <h2 className="text-[30px] font-bold leading-[1.2] tracking-[-0.045em] text-[#193F5B] sm:text-[38px] lg:text-[44px]">
            Better Healthcare,

            <span className="mt-1 block text-[#3978ED]">
              Just Four Simple Steps.
            </span>
          </h2>

          {/* Description */}
          <p className="mx-auto mt-4 max-w-xl text-[13px] leading-7 text-slate-500 sm:text-[14px]">
            Your journey to better health starts here. Discover specialists,
            schedule appointments, make secure payments, and receive
            professional medical care with CareSync.
          </p>
        </motion.div>

        {/* Workflow Timeline */}
        <div className="relative mx-auto max-w-6xl">

          {/* Desktop Connecting Line */}
          <div className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-[43px] hidden lg:block">
            <div className="h-px w-full border-t border-dashed border-[#D8E4F5]" />

            <motion.div
              initial={shouldReduceMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{
                duration: 1.4,
                delay: 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ transformOrigin: "left" }}
              className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-[#3978ED] via-blue-300 to-[#3978ED]/20"
            />
          </div>

          {/* Steps */}
          <motion.div
            variants={containerVariants}
            initial={shouldReduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            className="grid grid-cols-1 gap-11 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-12 lg:grid-cols-4 lg:gap-7"
          >
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <motion.div
                  key={step.number}
                  variants={revealVariants}
                  className="group relative flex flex-col items-center text-center"
                >
                  {/* Icon Circle */}
                  <div className="relative z-10 mb-6">

                    {/* Outer Ring */}
                    <div className="absolute -inset-2 rounded-full border border-[#E5EDF9] transition-all duration-500 group-hover:-inset-3 group-hover:border-[#BBD1F8]" />

                    {/* Main Circle */}
                    <div className="relative flex h-[88px] w-[88px] items-center justify-center rounded-full border border-[#DFE9F8] bg-[#F8FAFE] shadow-[0_5px_22px_rgba(25,63,91,0.04)] transition-all duration-500 group-hover:-translate-y-1 group-hover:scale-105 group-hover:bg-[#EFF5FF] group-hover:shadow-[0_14px_35px_rgba(57,120,237,0.13)]">
                      <div className="flex h-[68px] w-[68px] items-center justify-center rounded-full border border-white bg-white text-[#3978ED] shadow-sm transition-all duration-500 group-hover:border-blue-100">
                        <Icon
                          size={28}
                          strokeWidth={1.5}
                          className="transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                    </div>

                    {/* Number Badge */}
                    <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-white bg-[#3978ED] text-[9px] font-bold text-white shadow-md">
                      {step.number}
                    </span>
                  </div>

                  {/* Step Label */}
                  <span className="mb-2.5 text-[9px] font-bold tracking-[0.28em] text-[#3978ED]">
                    {step.label}
                  </span>

                  {/* Step Title */}
                  <h3 className="text-[20px] font-semibold tracking-[-0.035em] text-[#193F5B] transition-colors duration-300 group-hover:text-[#3978ED] sm:text-[21px]">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="mt-3 min-h-[76px] max-w-[260px] text-[12px] leading-[1.9] text-slate-500 sm:text-[13px]">
                    {step.description}
                  </p>

                  {/* Detail */}
                  <div className="mt-3 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400 transition-colors duration-300 group-hover:text-[#3978ED]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3978ED]" />
                    {step.detail}
                  </div>

                  {/* Feature List */}
                  <div className="mt-5 flex w-full max-w-[235px] flex-col gap-2.5 border-t border-slate-100 pt-4 text-left">
                    {step.features.map((feature) => {
                      const FeatureIcon = feature.icon;

                      return (
                        <div
                          key={feature.text}
                          className="flex items-center gap-2.5 text-[11px] text-slate-500 transition-colors duration-300 group-hover:text-[#193F5B]"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#F0F5FF] text-[#3978ED] transition-colors duration-300 group-hover:bg-[#E5EFFF]">
                            <FeatureIcon size={12} strokeWidth={1.8} />
                          </span>

                          <span>{feature.text}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Decorative Divider */}
                  <div className="mt-5 flex items-center gap-2">
                    <span className="h-px w-7 bg-slate-200 transition-all duration-300 group-hover:w-10 group-hover:bg-blue-300" />

                    <span className="h-1.5 w-1.5 rotate-45 bg-[#3978ED]/50 transition-transform duration-300 group-hover:rotate-90 group-hover:bg-[#3978ED]" />

                    <span className="h-px w-7 bg-slate-200 transition-all duration-300 group-hover:w-10 group-hover:bg-blue-300" />
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
