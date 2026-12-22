"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  HeartPulse,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Check,
  CalendarDays,
  Mail,
  LockKeyhole,
  Users,
  Award,
  Stethoscope,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";

const HERO_IMAGE =
  "https://images.unsplash.com/vector-1761644446701-751de8c95afe?q=80&w=2258&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";

const ease = [0.22, 1, 0.36, 1] as const;

const inputClass =
  "h-10.5 w-full rounded-xl border border-slate-200/90 bg-slate-50/80 px-3.5 text-[13px] font-medium text-slate-800 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

const labelClass = "mb-1.5 block text-[12px] font-semibold text-slate-700";

const features: {
  icon: LucideIcon;
  title: string;
  description: string;
}[] = [
  {
    icon: CalendarDays,
    title: "Easy Appointments",
    description: "Manage your consultations in just a few clicks.",
  },
  {
    icon: Stethoscope,
    title: "Trusted Specialists",
    description: "Connect with qualified healthcare professionals.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Healthcare",
    description: "Your personal information stays protected.",
  },
];

function GoogleIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-[18px] w-[18px]"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
        transform="translate(0 2)"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.24 5.61c4.23-3.91 6.68-9.67 6.68-17.26Z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.91-5.78l-7.24-5.61c-2.01 1.35-4.59 2.15-8.67 2.15-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
      />
    </svg>
  );
}

function GoogleAuthButton({
  reduceMotion,
}: {
  reduceMotion: boolean;
}) {
  const [loading, setLoading] = useState(false);

  const handleGoogleClick = () => {
    if (loading) return;

    setLoading(true);

    toast.info("Google sign-in will be available soon.", {
      description: "Google authentication has not been connected yet.",
    });

    setLoading(false);
  };

  return (
    <motion.button
      type="button"
      onClick={handleGoogleClick}
      disabled={loading}
      whileHover={reduceMotion ? undefined : { y: -2, scale: 1.01 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.2 }}
      className="flex h-10.5 w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/10"
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
      ) : (
        <GoogleIcon />
      )}
      Continue with Google
    </motion.button>
  );
}

function PasswordInput({
  value,
  onChange,
  visible,
  onToggle,
}: {
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="group relative">
      <LockKeyhole
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within:text-blue-600"
      />

      <input
        id="password"
        type={visible ? "text" : "password"}
        name="password"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        minLength={6}
        autoComplete="new-password"
        placeholder="Enter your password"
        className={`${inputClass} pl-10 pr-11`}
      />

      <button
        type="button"
        onClick={onToggle}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={visible ? "visible" : "hidden"}
            initial={{ opacity: 0, scale: 0.7, rotate: -25 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.7, rotate: 25 }}
            transition={{ duration: 0.15 }}
          >
            {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          </motion.span>
        </AnimatePresence>
      </button>
    </div>
  );
}

export default function LoginPage() {
  const reduceMotion = useReducedMotion();
  const shouldReduceMotion = reduceMotion ?? false;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    const normalizedEmail = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!password || password.length < 6) {
      toast.error("Password must contain at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      // Better Auth login integration will be added here.
      toast.info("Login authentication is not connected yet.", {
        description: "Your form is ready for Better Auth integration.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#F3F6FB] font-sans lg:grid lg:h-dvh lg:min-h-0 lg:grid-cols-[0.9fr_1.1fr] lg:overflow-hidden">

      {/* LEFT HERO PANEL */}

      <motion.aside
        initial={shouldReduceMotion ? false : { opacity: 0, x: -35 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.75, ease }}
        className="relative hidden h-dvh min-h-0 overflow-hidden lg:sticky lg:top-0 lg:flex"
      >
        <img
          src={HERO_IMAGE}
          alt="Healthcare professional"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[#07172F]/75 via-[#102D63]/65 to-[#06172F]/95" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07172F]/40 via-transparent to-transparent" />

        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  x: [0, 25, -15, 0],
                  y: [0, -20, 15, 0],
                  scale: [1, 1.12, 0.95, 1],
                }
          }
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -left-36 bottom-20 h-[420px] w-[420px] rounded-full bg-blue-400/20 blur-[100px]"
        />

        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  x: [0, -18, 12, 0],
                  y: [0, 18, -12, 0],
                  scale: [1, 1.1, 0.92, 1],
                }
          }
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -right-24 top-20 h-72 w-72 rounded-full bg-teal-400/15 blur-[100px]"
        />

        <div className="relative z-10 flex h-full min-h-0 w-full flex-col px-6 py-5 xl:px-9 xl:py-6 2xl:px-11 2xl:py-7">

          {/* BRAND */}

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2, ease }}
          >
            <Link href="/" className="flex w-fit items-center gap-3">
              <motion.div
                whileHover={
                  shouldReduceMotion ? undefined : { rotate: -8, scale: 1.08 }
                }
                transition={{ duration: 0.25 }}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white shadow-lg backdrop-blur-xl xl:h-11 xl:w-11"
              >
                <HeartPulse size={23} />
              </motion.div>

              <div>
                <span className="block text-[21px] font-bold tracking-tight text-white xl:text-[23px]">
                  CareSync
                </span>
                <span className="block text-[9px] font-semibold uppercase tracking-[0.22em] text-blue-200/70">
                  Healthcare Platform
                </span>
              </div>
            </Link>
          </motion.div>

          {/* HERO CONTENT */}

          <div className="flex min-h-0 flex-1 flex-col justify-center py-4 xl:py-5">
            <motion.div
              initial={
                shouldReduceMotion
                  ? false
                  : { opacity: 0, y: 15, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.25, ease }}
              className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur-xl xl:mb-5"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>

              <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-blue-100 xl:text-[10px]">
                Connected Healthcare Platform
              </span>
            </motion.div>

            <h1 className="text-[clamp(29px,3vw,44px)] font-bold leading-[1.08] tracking-[-0.035em] text-white 2xl:text-[48px]">
              Your health.
              <br />
              Your journey.
              <br />
              <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-teal-300 bg-clip-text text-transparent">
                Better connected.
              </span>
            </h1>

            <p className="mt-3 max-w-[420px] text-[11px] leading-5 text-blue-100/80 xl:mt-4 xl:text-[13px] xl:leading-6">
              Welcome back to CareSync. Discover trusted healthcare
              professionals, manage appointments and stay connected with
              your healthcare journey.
            </p>

            {/* FEATURES */}

            <div className="mt-5 space-y-2 xl:mt-6 xl:space-y-2.5">
              {features.map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.title}
                    initial={
                      shouldReduceMotion ? false : { opacity: 0, y: 18 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: shouldReduceMotion ? 0 : 0.45 + index * 0.12,
                      ease,
                    }}
                    whileHover={
                      shouldReduceMotion ? undefined : { x: 6, scale: 1.015 }
                    }
                    className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.07] p-2.5 backdrop-blur-xl transition-colors duration-300 hover:border-white/25 hover:bg-white/[0.12] xl:p-3"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/10 text-sky-200 transition-colors group-hover:bg-white/20 xl:h-10 xl:w-10">
                      <Icon size={18} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-[12px] font-semibold text-white xl:text-[13px]">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-[10px] leading-4 text-blue-100/65 xl:text-[11px] xl:leading-5">
                        {item.description}
                      </p>
                    </div>

                    <ArrowRight
                      size={15}
                      className="ml-auto shrink-0 text-white/35 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-white"
                    />
                  </motion.div>
                );
              })}
            </div>

            {/* TRUST STATISTICS */}

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.85, ease }}
              className="mt-5 grid max-w-[440px] grid-cols-3 gap-2 border-t border-white/15 pt-4 [@media(max-height:760px)]:hidden"
            >
              <div>
                <div className="flex items-center gap-2 text-white">
                  <Users size={16} className="text-sky-300" />
                  <span className="text-[15px] font-bold xl:text-[17px]">
                    Care
                  </span>
                </div>
                <p className="mt-1 text-[9px] text-blue-100/60 xl:text-[10px]">
                  Patient focused
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-white">
                  <Award size={16} className="text-teal-300" />
                  <span className="text-[15px] font-bold xl:text-[17px]">
                    Trust
                  </span>
                </div>
                <p className="mt-1 text-[9px] text-blue-100/60 xl:text-[10px]">
                  Verified experts
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-white">
                  <ShieldCheck size={16} className="text-amber-300" />
                  <span className="text-[15px] font-bold xl:text-[17px]">
                    Secure
                  </span>
                </div>
                <p className="mt-1 text-[9px] text-blue-100/60 xl:text-[10px]">
                  Privacy focused
                </p>
              </div>
            </motion.div>
          </div>

          {/* HERO FOOTER */}

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.9, ease }}
            className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3"
          >
            <div className="flex flex-wrap gap-x-3 gap-y-1.5">
              {[
                "Patient-first care",
                "Trusted specialists",
                "Privacy focused",
              ].map((item) => (
                <span
                  key={item}
                  className="flex items-center gap-1.5 text-[9px] font-medium text-blue-100/70 xl:text-[10px]"
                >
                  <Check size={11} className="text-emerald-300" />
                  {item}
                </span>
              ))}
            </div>

            <p className="flex items-center gap-1.5 text-[9px] text-blue-100/50">
              <ShieldCheck size={12} />
              Your Health, Our Priority.
            </p>
          </motion.div>
        </div>
      </motion.aside>

      {/* MOBILE BRAND */}

      <motion.header
        initial={shouldReduceMotion ? false : { opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease }}
        className="relative overflow-hidden bg-[#102D63] px-5 py-4 sm:px-8 lg:hidden"
      >
        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  x: [0, 15, -10, 0],
                  y: [0, -10, 10, 0],
                }
          }
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -right-12 -top-16 h-44 w-44 rounded-full bg-blue-400/20 blur-3xl"
        />

        <Link href="/" className="relative flex w-fit items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white">
            <HeartPulse size={22} />
          </div>

          <div>
            <span className="block text-xl font-bold tracking-tight text-white">
              CareSync
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-blue-200/70">
              Healthcare Platform
            </span>
          </div>
        </Link>

        <p className="relative mt-2 max-w-sm text-[11px] leading-5 text-blue-100/80">
          Better healthcare, connected care. Welcome back to your
          healthcare journey.
        </p>
      </motion.header>

      {/* RIGHT LOGIN PANEL */}

      <motion.section
        initial={shouldReduceMotion ? false : { opacity: 0, x: 35 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{
          duration: 0.75,
          delay: 0.12,
          ease,
        }}
        className="relative flex min-h-screen min-w-0 flex-col overflow-x-hidden bg-white px-4 py-5 sm:px-7 md:px-10 lg:h-dvh lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:px-8 lg:py-5 xl:px-12 2xl:px-14"
      >
        {/* BACKGROUND DECORATIONS */}

        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  scale: [1, 1.15, 1],
                  x: [0, 15, 0],
                  y: [0, 10, 0],
                }
          }
          transition={{
            duration: 16,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none fixed -right-28 -top-28 h-72 w-72 rounded-full bg-blue-100/50 blur-3xl"
        />

        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  scale: [1, 1.1, 1],
                  x: [0, -12, 0],
                  y: [0, -10, 0],
                }
          }
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none fixed -bottom-28 left-1/2 h-72 w-72 rounded-full bg-teal-100/40 blur-3xl"
        />

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.6,
            delay: 0.25,
            ease,
          }}
          className="relative mx-auto my-auto w-full max-w-[400px] py-3"
        >

          {/* HEADING */}

          <div className="mb-5">
            <div className="mb-2.5 flex items-center gap-2">
              <motion.span
                initial={{ width: 0 }}
                animate={{ width: 28 }}
                transition={{ duration: 0.5, delay: 0.5, ease }}
                className="h-[3px] rounded-full bg-blue-600"
              />

              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">
                Welcome Back to CareSync
              </span>
            </div>

            <h1 className="text-[26px] font-bold tracking-tight text-slate-900 sm:text-[29px]">
              Sign in to your account
            </h1>

            <p className="mt-1.5 max-w-sm text-[11px] leading-5 text-slate-500">
              Access your healthcare dashboard, manage appointments and
              stay connected with your trusted specialists.
            </p>
          </div>

          {/* LOGIN FORM */}

          <form onSubmit={handleSubmit} className="space-y-3">

            {/* EMAIL */}

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, ease }}
            >
              <label htmlFor="email" className={labelClass}>
                Email Address
              </label>

              <div className="group relative">
                <Mail
                  size={16}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within:text-blue-600"
                />

                <input
                  id="email"
                  type="email"
                  name="email"
                  required
                  autoComplete="off"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={`${inputClass} pl-10`}
                />
              </div>
            </motion.div>

            {/* PASSWORD */}

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.38, ease }}
            >
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-[12px] font-semibold text-slate-700"
                >
                  Password
                </label>
              </div>

              <PasswordInput
                value={password}
                onChange={setPassword}
                visible={showPassword}
                onToggle={() => setShowPassword((previous) => !previous)}
              />
            </motion.div>

            {/* REMEMBER ME */}

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, ease }}
              className="flex items-center justify-between pt-0.5"
            >
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-blue-600 focus:ring-blue-500"
                />

                <span className="text-[11px] text-slate-600">
                  Remember me
                </span>
              </label>

              <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
                <ShieldCheck size={13} className="text-teal-600" />
                Secure login
              </span>
            </motion.div>

            {/* SUBMIT BUTTON */}

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.52, ease }}
              className="pt-1"
            >
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={
                  shouldReduceMotion ? undefined : { y: -2, scale: 1.01 }
                }
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="group flex h-10.5 w-full items-center justify-center gap-2 rounded-xl bg-[#1746A2] text-[12px] font-semibold text-white shadow-lg shadow-blue-900/15 transition-all duration-200 hover:bg-[#123B8C] hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Please wait...
                  </>
                ) : (
                  <>
                    Sign In to CareSync
                    <ArrowRight
                      size={15}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </>
                )}
              </motion.button>
            </motion.div>
          </form>

          {/* DIVIDER */}

          <div className="my-4 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Or continue with
            </span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          {/* GOOGLE LOGIN */}

          <GoogleAuthButton reduceMotion={shouldReduceMotion} />

          {/* REGISTER LINK */}

          <div className="mt-5 border-t border-slate-100 pt-4 text-center">
            <p className="text-[11px] text-slate-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-blue-600 transition hover:text-blue-800 hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>

          {/* SECURITY FOOTER */}

          <div className="mt-4 flex items-center justify-center gap-2 text-center">
            <ShieldCheck size={13} className="shrink-0 text-teal-600" />

            <p className="text-[10px] text-slate-400">
              Your information is handled securely by CareSync.
            </p>
          </div>
        </motion.div>
      </motion.section>
    </main>
  );
}