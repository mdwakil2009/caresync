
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
  { name: "Medical Departments", href: "/departments" },
  { name: "About CareSync", href: "/about" },
  { name: "Contact Us", href: "/#contact" },
];

const serviceLinks = [
  { name: "Book an Appointment", href: "/doctors" },
  { name: "Online Consultation", href: "/doctors" },
  { name: "Find a Specialist", href: "/doctors" },
  { name: "Patient Support", href: "/#contact" },
];

const commitmentItems = [
  {
    icon: ShieldCheck,
    title: "Verified Specialists",
    description: "Trusted and verified healthcare professionals.",
  },
  {
    icon: HeartPulse,
    title: "Patient First",
    description: "Your health and comfort come first.",
  },
  {
    icon: Activity,
    title: "Connected Care",
    description: "Healthcare access made simple and convenient.",
  },
];

// Brand icons use inline SVG, not lucide-react.
function SocialIcon({ type }: { type: string }) {
  const common = {
    width: 19,
    height: 19,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": true as const,
  };

  switch (type) {
    case "facebook":
      return (
        <svg {...common}>
          <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.5 1.6-1.5h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4Z" />
        </svg>
      );

    case "instagram":
      return (
        <svg {...common}>
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle
            cx="12"
            cy="12"
            r="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="17.5" cy="6.8" r="1.2" />
        </svg>
      );

    case "linkedin":
      return (
        <svg {...common}>
          <path d="M5.2 8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM3.5 10h3.4v10H3.5V10Zm5.5 0h3.3v1.4h.1a3.6 3.6 0 0 1 3.3-1.7c3.5 0 4.2 2.2 4.2 5V20h-3.4v-4.7c0-1.1 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5V20H9V10Z" />
        </svg>
      );

    case "youtube":
      return (
        <svg {...common}>
          <path d="M23 7.1a3 3 0 0 0-2.1-2.1C19 4.5 12 4.5 12 4.5s-7 0-8.9.5A3 3 0 0 0 1 7.1 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.9 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.9 31 31 0 0 0-.5-4.9ZM9.8 15.5v-7l6 3.5-6 3.5Z" />
        </svg>
      );

    default:
      return null;
  }
}

const socialLinks = [
  {
    name: "Facebook",
    icon: "facebook",
    href: "https://www.facebook.com/",
  },
  {
    name: "Instagram",
    icon: "instagram",
    href: "https://www.instagram.com/",
  },
  {
    name: "LinkedIn",
    icon: "linkedin",
    href: "https://www.linkedin.com/",
  },
  {
    name: "YouTube",
    icon: "youtube",
    href: "https://www.youtube.com/",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" as const },
  },
};

export default function Footer({
  currentYear = new Date().getFullYear(),
}: {
  currentYear?: number;
}) {
  const shouldReduceMotion = useReducedMotion();

  const animationProps = shouldReduceMotion
    ? {}
    : {
        initial: "hidden" as const,
        whileInView: "visible" as const,
        viewport: { once: true, amount: 0.15 },
        variants: fadeUp,
      };

  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-36 h-80 w-80 rounded-full bg-teal-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Main footer */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.85fr_0.9fr_1.15fr] lg:gap-12 lg:py-16">
          {/* Brand section */}
          <motion.div {...animationProps} className="max-w-sm">
            <Link
              href="/"
              aria-label="CareSync home"
              className="group inline-flex items-center gap-3"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 to-sky-400 text-ink shadow-lg shadow-teal-500/15 transition-transform duration-300 group-hover:scale-105">
                <HeartPulse size={27} strokeWidth={2.5} />
              </div>

              <div>
                <span className="block text-2xl font-extrabold tracking-tight">
                  Care<span className="text-brand-accent">Sync</span>
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Healthcare Connected
                </span>
              </div>
            </Link>

            <p className="mt-5 text-sm leading-7 text-slate-300">
              Making quality healthcare more accessible through trusted
              specialists, seamless appointments, and connected digital care.
            </p>

            {/* Social media */}
            <div className="mt-6">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
                Follow CareSync
              </p>

              <div className="flex items-center gap-2.5">
                {socialLinks.map((social) => (
                  <motion.a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit CareSync on ${social.name}`}
                    title={social.name}
                    whileHover={shouldReduceMotion ? undefined : {
                      y: -4,
                      scale: 1.08,
                    }}
                    whileTap={shouldReduceMotion ? undefined : {
                      scale: 0.94,
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-slate-300 transition-colors duration-300 hover:border-brand-accent/40 hover:bg-brand-accent hover:text-ink"
                  >
                    <SocialIcon type={social.icon} />
                  </motion.a>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Explore links */}
          <motion.div {...animationProps}>
            <h3 className="mb-5 text-sm font-bold tracking-wide text-white">
              Explore
            </h3>

            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-sm text-slate-300 transition-colors duration-200 hover:text-brand-accent"
                  >
                    <span>{link.name}</span>
                    <ArrowUpRight
                      size={13}
                      className="opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Services */}
          <motion.div {...animationProps}>
            <h3 className="mb-5 text-sm font-bold tracking-wide text-white">
              Our Services
            </h3>

            <ul className="space-y-3">
              {serviceLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-sm text-slate-300 transition-colors duration-200 hover:text-brand-accent"
                  >
                    <span>{link.name}</span>
                    <ArrowUpRight
                      size={13}
                      className="opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Commitment */}
          <motion.div {...animationProps}>
            <h3 className="mb-5 text-sm font-bold tracking-wide text-white">
              Why CareSync?
            </h3>

            <div className="space-y-4">
              {commitmentItems.map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-accent/10 text-brand-accent">
                      <Icon size={17} />
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-white">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 py-5 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-slate-400">
            © {currentYear} CareSync. All rights reserved.
          </p>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Stethoscope size={14} className="text-brand-accent" />
            <span>Better care, connected.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
