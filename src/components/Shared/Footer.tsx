"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Find Specialists", href: "/doctors" },
  { name: "Clinics & Departments", href: "/#departments" },
  { name: "How It Works", href: "/#how-it-works" },
  { name: "AI Health Assistant", href: "/ai-assistant" },
];

const companyLinks = [
  { name: "About CareSync", href: "/about" },
  { name: "Contact Support", href: "/#contact" },
  { name: "Explore Specialists", href: "/doctors" },
];

const commitments = [
  {
    title: "Verified Specialists",
    description:
      "Connecting patients with qualified medical professionals.",
    icon: Stethoscope,
  },
  {
    title: "Secure Experience",
    description:
      "Supporting reliable booking and payment experiences.",
    icon: ShieldCheck,
  },
  {
    title: "Connected Healthcare",
    description:
      "Making specialist care more accessible and convenient.",
    icon: Activity,
  },
];

const footerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const columnVariants = {
  hidden: {
    opacity: 0,
    y: 24,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: "easeOut" as const,
    },
  },
};

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const shouldReduceMotion = useReducedMotion();

  const motionContainer = shouldReduceMotion
    ? {}
    : {
        initial: "hidden" as const,
        whileInView: "visible" as const,
        viewport: { once: true, amount: 0.08 },
        variants: footerVariants,
      };

  const motionItem = shouldReduceMotion
    ? {}
    : { variants: columnVariants };

  const hoverAnimation = shouldReduceMotion
    ? {}
    : {
        whileHover: { y: -4 },
        whileTap: { scale: 0.96 },
        transition: { type: "spring" as const, stiffness: 350, damping: 20 },
      };

  return (
    <footer className="relative isolate overflow-hidden bg-[#102C41] text-white">

      {/* Animated Background */}

      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  x: [0, 25, 0],
                  y: [0, 20, 0],
                  scale: [1, 1.08, 1],
                }
          }
          transition={{
            duration: 16,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -right-32 -top-40 h-96 w-96 rounded-full bg-[#378A88]/10 blur-[100px]"
        />

        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  x: [0, -20, 0],
                  y: [0, -15, 0],
                }
          }
          transition={{
            duration: 19,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-[#378A88]/10 blur-[110px]"
        />

        <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full border border-white/[0.045]" />
        <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full border border-white/[0.045]" />
        <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full border border-white/[0.04]" />

        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#76C7BB]/50 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* Main Footer Content */}

        <motion.div
          {...motionContainer}
          className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-12 lg:py-16"
        >

          {/* Brand Column */}

          <motion.div
            {...motionItem}
            className="max-w-sm"
          >

            {/* Logo */}

            <Link
              href="/"
              aria-label="CareSync Home"
              className="group inline-flex items-center gap-3"
            >
              <motion.div
                {...hoverAnimation}
                className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.07] text-[#76C7BB] transition-all duration-300 group-hover:border-[#76C7BB]/50 group-hover:bg-[#378A88]/20"
              >
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

                <HeartPulse
                  className="relative h-7 w-7"
                  strokeWidth={1.8}
                />
              </motion.div>

              <div>
                <span className="block text-[25px] font-bold tracking-tight text-white">
                  Care<span className="text-[#76C7BB]">Sync</span>
                </span>

                <span className="block text-[9px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                  Healthcare, Connected
                </span>
              </div>
            </Link>

            {/* Brand Description */}

            <p className="mt-6 text-[13px] leading-7 text-slate-300">
              CareSync connects patients with verified medical specialists
              through smarter appointments, secure payments and seamless
              telehealth experiences.
            </p>

            {/* Trust Indicator */}

            <motion.div
              whileHover={
                shouldReduceMotion ? undefined : { scale: 1.025 }
              }
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#76C7BB]/20 bg-[#378A88]/10 px-3.5 py-2 transition-colors hover:border-[#76C7BB]/40 hover:bg-[#378A88]/20"
            >
              <ShieldCheck className="h-4 w-4 text-[#76C7BB]" />

              <span className="text-[10px] font-medium tracking-wide text-slate-300">
                Your Care. Your Confidence.
              </span>
            </motion.div>

            {/* Social Links */}

            <div className="mt-7">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Follow CareSync
              </p>

              <div className="flex items-center gap-3">

                {/* X Social Link */}

                <motion.a
                  href="https://x.com/your-username"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="CareSync on X"
                  {...hoverAnimation}
                  className="group flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-white transition-all duration-300 hover:border-[#76C7BB]/50 hover:bg-[#378A88] hover:text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-[17px] w-[17px] transition-transform duration-300 group-hover:rotate-[-8deg]"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.847h-7.406l-5.8-7.584-6.637 7.584H.474l8.6-9.83L0 1.153h7.594l5.243 6.932zm-1.291 19.49h2.039L6.486 3.24H4.298z" />
                  </svg>
                </motion.a>

              </div>
            </div>
          </motion.div>

          {/* Explore Links */}

          <motion.div {...motionItem}>
            <h3 className="mb-6 flex items-center gap-2 text-[13px] font-bold text-white">
              <span className="h-5 w-1 rounded-full bg-[#378A88]" />
              Explore
            </h3>

            <ul className="space-y-4">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-[12px] text-slate-300 transition-colors duration-300 hover:text-[#76C7BB]"
                  >
                    <span className="h-1 w-1 shrink-0 rounded-full bg-slate-500 transition-all duration-300 group-hover:w-2 group-hover:bg-[#76C7BB]" />

                    <span className="transition-transform duration-300 group-hover:translate-x-1">
                      {link.name}
                    </span>

                    <ArrowUpRight className="h-3 w-3 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Company Links */}

          <motion.div {...motionItem}>
            <h3 className="mb-6 flex items-center gap-2 text-[13px] font-bold text-white">
              <span className="h-5 w-1 rounded-full bg-[#378A88]" />
              Company
            </h3>

            <ul className="space-y-4">
              {companyLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-[12px] text-slate-300 transition-colors duration-300 hover:text-[#76C7BB]"
                  >
                    <span className="h-1 w-1 shrink-0 rounded-full bg-slate-500 transition-all duration-300 group-hover:w-2 group-hover:bg-[#76C7BB]" />

                    <span className="transition-transform duration-300 group-hover:translate-x-1">
                      {link.name}
                    </span>

                    <ArrowUpRight className="h-3 w-3 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>

            {/* Support Note */}

            <div className="mt-7 border-t border-white/[0.08] pt-5">
              <p className="text-[11px] leading-6 text-slate-400">
                Need assistance? Our support team is here to help.
              </p>

              <Link
                href="/#contact"
                className="group mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#76C7BB] transition-colors hover:text-white"
              >
                Get in touch

                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </motion.div>

          {/* Healthcare Column */}

          <motion.div {...motionItem}>
            <h3 className="mb-6 flex items-center gap-2 text-[13px] font-bold text-white">
              <span className="h-5 w-1 rounded-full bg-[#378A88]" />
              Our Commitment
            </h3>

            <div className="space-y-3">
              {commitments.map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.title}
                    initial={false}
                    whileHover={
                      shouldReduceMotion
                        ? undefined
                        : { x: 5, backgroundColor: "rgba(255,255,255,0.045)" }
                    }
                    transition={{ duration: 0.25 }}
                    className="group flex items-start gap-3 rounded-xl border border-transparent p-2 transition-colors duration-300 hover:border-white/[0.08]"
                  >
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-[#76C7BB] transition-all duration-300 group-hover:bg-[#378A88]/25 group-hover:text-white">
                      <Icon
                        className="h-4 w-4 transition-transform duration-300 group-hover:scale-110"
                        strokeWidth={1.8}
                      />
                    </div>

                    <div>
                      <h4 className="text-xs font-semibold text-white">
                        {item.title}
                      </h4>

                      <p className="mt-1 text-[11px] leading-5 text-slate-400">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>

        {/* Health Disclaimer */}

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="border-t border-white/10 py-6"
        >
          <div className="group relative flex flex-col gap-3 overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.035] p-4 transition-colors duration-300 hover:border-[#76C7BB]/20 sm:flex-row sm:items-start sm:gap-4 sm:p-5">

            <div className="absolute inset-y-0 left-0 w-[2px] bg-[#378A88]" />

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#378A88]/15 text-[#76C7BB] transition-transform duration-300 group-hover:scale-105">
              <ShieldCheck className="h-[18px] w-[18px]" />
            </div>

            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.12em] text-white">
                Important Health Disclaimer
              </h4>

              <p className="mt-2 text-[11px] leading-6 text-slate-400 sm:text-xs">
                CareSync is a healthcare booking and telehealth platform.
                Information provided through the platform and AI Health
                Assistant is for informational purposes only and does not
                replace professional medical advice, diagnosis or treatment.
                AI-generated guidance is not a medical diagnosis. CareSync
                is not an emergency service. For urgent medical assistance,
                contact your local emergency services immediately.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Copyright Bar */}

        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 text-center sm:flex-row sm:text-left">

          <p className="text-[11px] text-slate-400">
            © {currentYear}{" "}
            <span className="font-semibold text-white">CareSync.</span>{" "}
            All rights reserved.
          </p>

          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span>Made for better healthcare</span>

            <motion.span
              animate={
                shouldReduceMotion
                  ? undefined
                  : { scale: [1, 1.2, 1] }
              }
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="inline-flex"
            >
              <HeartPulse className="h-3.5 w-3.5 text-[#76C7BB]" />
            </motion.span>

            <span>with care.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}