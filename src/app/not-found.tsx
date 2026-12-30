
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  Activity,
  ArrowRight,
  HeartPulse,
  Home,
  Search,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

export default function NotFound() {
  const [loading, setLoading] = useState(true);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoading(false);
    }, 1600);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <main className="relative flex min-h-[calc(100vh-80px)] items-center justify-center overflow-hidden bg-[#F7FAFC] px-5 py-10 text-[#193F5B]">

      {/* Background */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-72 w-72 rounded-full bg-blue-100/60 blur-[90px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-72 w-72 rounded-full bg-teal-100/60 blur-[90px]" />

      <AnimatePresence mode="wait" initial={false}>
        {loading ? (
          /* Loading Screen */
          <motion.section
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: 0.96,
              filter: "blur(8px)",
            }}
            transition={{ duration: reduceMotion ? 0 : 0.35 }}
            className="relative z-10 flex w-full max-w-xs flex-col items-center text-center"
          >
            {/* Brand */}
            <div className="mb-7 flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3978ED] text-white shadow-lg shadow-blue-200">
                <HeartPulse size={23} />
              </div>

              <span className="text-xl font-bold tracking-tight">
                Care<span className="text-[#3978ED]">Sync</span>
              </span>
            </div>

            {/* Medical Loader */}
            <div className="relative flex h-24 w-24 items-center justify-center">
              <motion.div
                animate={
                  reduceMotion
                    ? undefined
                    : { rotate: 360 }
                }
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="absolute inset-0 rounded-full border-[3px] border-blue-100 border-t-[#3978ED] border-r-[#378A88]"
              />

              <motion.div
                animate={
                  reduceMotion
                    ? undefined
                    : { scale: [1, 1.12, 1] }
                }
                transition={{
                  duration: 1.3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#3978ED] shadow-lg shadow-blue-100"
              >
                <Activity size={29} />
              </motion.div>

              <motion.span
                animate={
                  reduceMotion
                    ? undefined
                    : { y: [-3, 3, -3] }
                }
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
                className="absolute -right-2 top-1 flex h-8 w-8 items-center justify-center rounded-xl bg-[#E5F7F4] text-[#378A88] shadow-sm"
              >
                <Stethoscope size={16} />
              </motion.span>
            </div>

            <h2 className="mt-7 text-base font-bold">
              Preparing your experience
            </h2>

            <p className="mt-2 text-xs text-slate-500">
              Finding the right direction for you...
            </p>

            {/* Animated dots */}
            <div className="mt-5 flex items-center gap-1.5">
              {[0, 1, 2].map((item) => (
                <motion.span
                  key={item}
                  animate={
                    reduceMotion
                      ? undefined
                      : {
                          opacity: [0.3, 1, 0.3],
                          y: [0, -4, 0],
                        }
                  }
                  transition={{
                    duration: 0.9,
                    repeat: Infinity,
                    delay: item * 0.2,
                  }}
                  className="h-1.5 w-1.5 rounded-full bg-[#3978ED]"
                />
              ))}
            </div>

            <p className="mt-7 text-[9px] font-semibold uppercase tracking-[0.22em] text-slate-400">
              Healthcare, in sync
            </p>
          </motion.section>
        ) : (
          /* Not Found Screen */
          <motion.section
            key="not-found"
            initial={{
              opacity: 0,
              y: 18,
              scale: 0.97,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.5,
              ease: "easeOut",
            }}
            className="relative z-10 mx-auto w-full max-w-lg text-center"
          >
            {/* Label */}
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3.5 py-1.5 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#378A88]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#378A88]">
                CareSync Navigation
              </span>
            </div>

            {/* Illustration */}
            <div className="relative mx-auto mb-1 flex h-28 w-40 items-center justify-center">
              <motion.div
                animate={
                  reduceMotion
                    ? undefined
                    : { y: [-5, 5, -5] }
                }
                transition={{
                  duration: 3.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative flex h-20 w-20 items-center justify-center rounded-[23px] border border-blue-100 bg-white shadow-lg shadow-blue-100/60"
              >
                <HeartPulse
                  size={43}
                  strokeWidth={1.6}
                  className="text-[#3978ED]"
                />

                <motion.span
                  animate={
                    reduceMotion
                      ? undefined
                      : { scale: [1, 1.12, 1] }
                  }
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                  }}
                  className="absolute -right-3 -top-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#E5F7F4] text-[#378A88] shadow-sm"
                >
                  <Search size={17} />
                </motion.span>
              </motion.div>

              <motion.span
                animate={
                  reduceMotion
                    ? undefined
                    : { x: [-3, 3, -3] }
                }
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                }}
                className="absolute bottom-1 left-2 flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-white text-[#3978ED] shadow-sm"
              >
                <Activity size={16} />
              </motion.span>

              <span className="absolute bottom-0 right-3 flex h-7 w-7 items-center justify-center rounded-lg bg-[#193F5B] text-white shadow-md">
                <ShieldCheck size={15} />
              </span>
            </div>

            {/* Compact 404 */}
            <motion.h1
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.12, duration: 0.45 }}
              className="text-[76px] font-black leading-none tracking-[-0.09em] text-[#193F5B] sm:text-[96px]"
            >
              4<span className="text-[#3978ED]">0</span>4
            </motion.h1>

            {/* Message */}
            <div className="mt-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#378A88]">
                Oops! Page not found
              </p>

              <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
                Lost your way?
              </h2>

              <p className="mx-auto mt-3 max-w-sm text-xs leading-6 text-slate-500 sm:text-sm">
                The page you&apos;re looking for doesn&apos;t
                exist or may have been moved. Let&apos;s get
                you back to the right place.
              </p>
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
              <Link
                href="/"
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#3978ED] px-6 text-xs font-semibold text-white shadow-md shadow-blue-200/70 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#2563EB]"
              >
                <Home size={15} />
                Back to Home
                <ArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/doctors"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 text-xs font-semibold text-[#193F5B] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#3978ED] hover:bg-blue-50"
              >
                <Search size={15} />
                Find Specialists
              </Link>
            </div>

            {/* Footer */}
            <div className="mt-8 flex items-center justify-center gap-2 text-[10px] font-medium text-slate-400">
              <HeartPulse size={13} className="text-[#378A88]" />
              CareSync — Healthcare, in sync
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
