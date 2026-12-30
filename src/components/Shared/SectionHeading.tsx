"use client";

import type { ReactNode } from "react";
import { motion, type Variants } from "framer-motion";

import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

export type SectionHeadingProps = {
  id?: string;
  eyebrow?: string;
  eyebrowIcon?: ReactNode;
  title: ReactNode;
  highlight?: string;
  description?: string;
  align?: "center" | "left";
  tone?: "light" | "dark";
  className?: string;
};

/**
 * Shared section heading used across public pages: consistent scale, weight,
 * supporting copy and the premium animated underline that echoes the home hero.
 */
export default function SectionHeading({
  id,
  eyebrow,
  eyebrowIcon,
  title,
  highlight,
  description,
  align = "center",
  tone = "light",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";
  const dark = tone === "dark";

  return (
    <motion.header
      variants={stagger}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.35 }}
      className={cn(centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl", className)}
    >
      {eyebrow && (
        <motion.p
          variants={rise}
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold shadow-sm backdrop-blur-sm",
            dark
              ? "border-white/15 bg-white/10 text-teal-50"
              : "border-teal-700/15 bg-white/90 text-teal-800",
          )}
        >
          {eyebrowIcon}
          {eyebrow}
        </motion.p>
      )}

      <motion.h2
        id={id}
        variants={rise}
        className={cn(
          "cs-section-title",
          eyebrow && "mt-4",
          dark && "text-white",
        )}
      >
        {title}{" "}
        {highlight && (
          <span className="relative inline-block">
            <span
              className={cn(
                "bg-gradient-to-r bg-clip-text text-transparent",
                dark
                  ? "from-teal-200 to-sky-200"
                  : "from-teal-700 to-sky-700",
              )}
            >
              {highlight}
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 200 12"
              preserveAspectRatio="none"
              className="absolute -bottom-2 left-0 h-3 w-full"
            >
              <motion.path
                d="M3 9C50 3 130 2 197 7"
                fill="none"
                stroke={dark ? "#99F6E4" : "#2DD4BF"}
                strokeWidth="3.5"
                strokeLinecap="round"
                variants={{
                  hidden: { pathLength: 0, opacity: 0 },
                  visible: {
                    pathLength: 1,
                    opacity: 1,
                    transition: { duration: 0.85, delay: 0.3, ease },
                  },
                }}
              />
            </svg>
          </span>
        )}
      </motion.h2>

      {description && (
        <motion.p
          variants={rise}
          className={cn(
            "mt-5 max-w-xl text-sm leading-7 sm:text-base",
            centered && "mx-auto",
            dark ? "text-teal-50/80" : "text-ink-soft",
          )}
        >
          {description}
        </motion.p>
      )}
    </motion.header>
  );
}
