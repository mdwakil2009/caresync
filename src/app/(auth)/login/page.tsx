"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  AnimatePresence, motion, useReducedMotion,
} from "framer-motion";
import {
  ArrowRight, Award, BarChart3, CalendarDays, Check, Eye, EyeOff, HeartPulse,
  LockKeyhole, Mail, Plus, ShieldCheck, Stethoscope, Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { notify } from "@/lib/toast";

import { signIn } from "@/lib/auth-client";

const ease = [0.22, 1, 0.36, 1] as const;

const inputClass =
  "h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 text-base font-medium text-ink shadow-sm shadow-slate-900/[0.02] outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-teal-300 hover:bg-white focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-600/10 [&:user-invalid]:border-rose-400 sm:text-[13px]";

const labelClass = "mb-1.5 block text-[12px] font-bold text-ink";

/* ---------- BrandLogo ---------- */

function BrandLogo() {
  return (
    <Link href="/" className="relative flex w-fit items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-ink to-brand-dark text-white shadow-lg shadow-teal-600/30">
        <HeartPulse size={23} />
      </div>
      <div>
        <span className="block text-[22px] font-extrabold leading-6 tracking-tight text-ink">
          CareSync
        </span>
        <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-teal-700">
          Healthcare Platform
        </span>
      </div>
    </Link>
  );
}

/* ---------- DoctorArt ---------- */

/*
 * Original vector doctor with soft shading.
 * To use a rendered 3D PNG instead, put it in /public and replace the <svg> with:
 *   <img src="/doctor-3d.png" alt="Healthcare professional" className={className} />
 */
function DoctorArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 520" className={className} role="img" aria-label="Healthcare professional" preserveAspectRatio="xMidYMax meet">
      <defs>
        <radialGradient id="skin" cx="42%" cy="35%" r="75%">
          <stop offset="0" stopColor="#FFDCC2" />
          <stop offset=".65" stopColor="#F5BC94" />
          <stop offset="1" stopColor="#DD9670" />
        </radialGradient>
        <linearGradient id="coat" x1="0" x2="1">
          <stop offset="0" stopColor="#D5E3F5" />
          <stop offset=".25" stopColor="#FFFFFF" />
          <stop offset=".75" stopColor="#F6F9FE" />
          <stop offset="1" stopColor="#C9DAF0" />
        </linearGradient>
        <radialGradient id="hair" cx="40%" cy="25%" r="80%">
          <stop offset="0" stopColor="#7A4A32" />
          <stop offset="1" stopColor="#2E1A12" />
        </radialGradient>
        <linearGradient id="shirt" y1="0" y2="1" x1="0" x2="0">
          <stop offset="0" stopColor="#C7F0EA" />
          <stop offset="1" stopColor="#8FD3C8" />
        </linearGradient>
      </defs>

      {/* neck, coat, shirt */}
      <path d="M150 190h60v62q-30 28-60 0z" fill="url(#skin)" />
      <path d="M150 208q30 24 60 0v14q-30 22-60 0z" fill="#C9805C" opacity=".35" />
      <path d="M36 520V330q4-64 66-80l48-20h60l48 20q62 16 66 80v190z" fill="url(#coat)" />
      <path d="M150 230l30 120 30-120-30 22z" fill="url(#shirt)" />
      <path d="M150 230l30 22-20 20-18-28zM210 230l-30 22 20 20 18-28z" fill="#E6F7F4" />
      <path d="M171 254h18l-4 14 9 68-14 18-14-18 9-68z" fill="#0F5C5A" />
      <path d="M148 232l-36 24 16 32-12 14 64 120-30-120zM212 232l36 24-16 32 12 14-64 120 30-120z" fill="#FFFFFF" stroke="#C5D6EE" strokeWidth="2" />

      {/* stethoscope */}
      <g fill="none" stroke="#33415C" strokeWidth="7" strokeLinecap="round">
        <path d="M137 238c-26 30-30 70-24 112" />
        <path d="M223 238c22 30 28 60 24 92" />
        <path d="M232 372c-4-30 4-42 15-42s20 14 15 42" strokeWidth="5" />
      </g>
      <circle cx="113" cy="362" r="17" fill="#8C9BB5" stroke="#33415C" strokeWidth="6" />
      <circle cx="113" cy="362" r="6" fill="#DCE5F2" />

      {/* crossed arms */}
      <path d="M46 368q-8 54 30 70l150-4 12-52-132 6-18-48z" fill="url(#coat)" stroke="#BFD2EC" strokeWidth="2" />
      <path d="M314 368q8 58-34 74l-156 8-14-46 134-20 30-40z" fill="url(#coat)" stroke="#BFD2EC" strokeWidth="2" />
      <path d="M238 388q26-14 42-2 6 10-8 14l8 6q0 12-20 14l-24 2z" fill="url(#skin)" />
      <path d="M110 404q-24-8-36 6-2 12 14 12-4 12 14 14l22-4z" fill="url(#skin)" />

      {/* head */}
      <g transform="translate(180 204) scale(.86) translate(-180 -204)">
      <ellipse cx="112" cy="136" rx="13" ry="19" fill="url(#skin)" />
      <ellipse cx="248" cy="136" rx="13" ry="19" fill="url(#skin)" />
      <path d="M112 112q0-70 68-70t68 70q0 56-24 82-20 22-44 22t-44-22q-24-26-24-82z" fill="url(#skin)" />
      <path d="M108 128q-16-70 30-92 28-26 74-12 44 4 46 48 0 30-10 56-2-42-22-60-36 18-82 6-24 12-24 54z" fill="url(#hair)" />
      <path d="M137 108q14-9 29-2M194 106q15-7 29 2" stroke="#3B2216" strokeWidth="6" fill="none" strokeLinecap="round" />
      <g fill="#2B1A14">
        <ellipse cx="153" cy="133" rx="7" ry="9" />
        <ellipse cx="207" cy="133" rx="7" ry="9" />
      </g>
      <g fill="#fff">
        <circle cx="156" cy="129" r="2.5" />
        <circle cx="210" cy="129" r="2.5" />
      </g>
      <g fill="#9CCBFF" fillOpacity=".12" stroke="#1F2A44" strokeWidth="4">
        <rect x="129" y="115" width="46" height="38" rx="15" />
        <rect x="185" y="115" width="46" height="38" rx="15" />
        <path d="M175 130q5-5 10 0M129 128l-14-3M231 128l14-3" fill="none" />
      </g>
      <path d="M180 142q-9 21 2 22" stroke="#C9805C" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M160 180q20 14 40 0" fill="none" stroke="#A9533F" strokeWidth="4" strokeLinecap="round" />

      </g>
    </svg>
  );
}

/* ---------- MedicalScene ---------- */

/* Doctor in an arched frame with two floating glass cards. Shown from 1280px up. */
function MedicalScene() {
  const reduceMotion = useReducedMotion();
  const float = (delay: number) => ({
    animate: reduceMotion ? undefined : { y: [0, -7, 0] },
    transition: { duration: 6, delay, repeat: Infinity, ease: "easeInOut" as const },
  });
  const card =
    "absolute rounded-2xl border border-white/80 bg-white/90 shadow-[0_20px_40px_-15px_rgba(18,52,59,0.35)] backdrop-blur-xl";

  return (
    <div className="pointer-events-none relative hidden min-w-0 flex-1 items-end justify-center xl:flex">
      <div className="relative mb-3 h-[min(100%,680px)] w-full max-w-[420px]">
        <div className="absolute inset-x-3 bottom-0 top-[7%] overflow-hidden rounded-b-[32px] rounded-t-full bg-gradient-to-b from-teal-400 via-brand-dark to-ink shadow-[0_35px_70px_-30px_rgba(15,92,90,0.65)]">
          <div className="absolute left-1/2 top-10 aspect-square w-[82%] -translate-x-1/2 rounded-full border border-white/20" />
          <div className="absolute left-1/2 top-20 aspect-square w-[60%] -translate-x-1/2 rounded-full bg-white/10" />
          <DoctorArt className="absolute inset-x-0 bottom-0 h-[88%] w-full drop-shadow-[0_12px_24px_rgba(6,35,40,0.35)]" />
        </div>

        <Plus size={24} className="absolute left-4 top-[10%] text-teal-400" aria-hidden="true" />

        <motion.div {...float(0)} aria-hidden="true" className={`${card} right-0 top-[18%] flex items-center gap-2.5 p-2.5 pr-4`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
            <HeartPulse size={19} />
          </span>
          <span>
            <span className="block text-[10px] font-medium text-slate-500">Heart Rate</span>
            <span className="text-[16px] font-extrabold text-ink">72 <small className="text-[10px]">bpm</small></span>
          </span>
        </motion.div>

        <motion.div {...float(1.5)} aria-hidden="true" className={`${card} left-0 top-[34%] w-32 p-2.5`}>
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-ink">
            <BarChart3 size={13} className="text-teal-700" />
            Health Stats
          </p>
          <svg viewBox="0 0 140 44" className="mt-1 w-full">
            <path d="M2 36C18 8 34 16 46 27s26 14 40-2 26 4 34-3 10-14 18-19" fill="none" stroke="#0F766E" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </motion.div>
      </div>
    </div>
  );
}

/* ---------- HeroPanel ---------- */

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

const stats = [
  { icon: Users, title: "Care", text: "Patient focused", color: "text-teal-700" },
  { icon: Award, title: "Trust", text: "Verified experts", color: "text-teal-600" },
  { icon: ShieldCheck, title: "Secure", text: "Privacy focused", color: "text-amber-500" },
];

function HeroPanel() {
  return (
    <aside className="relative hidden min-h-0 overflow-hidden lg:flex lg:h-dvh lg:flex-col">
      {/* soft background: two glows and a fine dot grid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgb(15_92_90/0.14)_1px,transparent_0)] [background-size:22px_22px] [mask-image:linear-gradient(135deg,black,transparent_55%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-cyan-100/60 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 right-1/4 h-96 w-96 rounded-full bg-teal-200/40 blur-3xl" />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col px-7 py-5 xl:px-10 [@media(max-height:700px)]:py-4">
        <BrandLogo />

        <div className="flex min-h-0 flex-1 gap-6 pt-3">
          <div className="flex min-h-0 w-full max-w-[420px] flex-col justify-center overflow-y-auto [scrollbar-width:none] xl:w-[360px] xl:shrink-0 2xl:w-[420px]">
            <div className="my-auto py-1">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-white/80 py-1.5 pl-2.5 pr-3.5 shadow-sm backdrop-blur [@media(max-height:700px)]:mb-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/15" />
                <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-teal-800">
                  Connected Healthcare Platform
                </span>
              </div>

              <h2 className="text-[clamp(28px,min(3vw,5.6vh),50px)] font-extrabold leading-[1.06] tracking-[-0.04em] text-ink">
                Your health.
                <br />
                Your journey.
                <br />
                <span className="bg-gradient-to-r from-teal-900 via-teal-700 to-teal-500 bg-clip-text text-transparent">
                  Better connected.
                </span>
              </h2>
              <p className="mt-3 max-w-[350px] text-[12.5px] leading-[1.65] text-slate-600 [@media(max-height:700px)]:mt-2">
                Welcome back to CareSync. Discover trusted healthcare
                professionals, manage appointments and stay connected with
                your healthcare journey.
              </p>

              <div className="mt-4 divide-y divide-slate-100 rounded-2xl border border-white bg-white/75 px-3.5 shadow-[0_18px_45px_-20px_rgba(15,92,90,0.28)] backdrop-blur-xl [@media(max-height:700px)]:mt-3">
                {features.map(({ icon: Icon, title, description }) => (
                  <div key={title} className="group flex items-center gap-3 py-2.5 [@media(max-height:700px)]:py-1.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-dark to-teal-500 text-white shadow-md shadow-teal-600/25">
                      <Icon size={17} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[13px] font-bold text-ink">{title}</h3>
                      <p className="text-[11px] leading-4 text-slate-500">{description}</p>
                    </div>
                    <ArrowRight size={14} className="shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-teal-700" />
                  </div>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-3 divide-x divide-teal-200/70 [@media(max-height:700px)]:mt-3">
                {stats.map(({ icon: Icon, title, text, color }) => (
                  <div key={title} className="px-3 first:pl-1">
                    <div className="flex items-center gap-1.5 text-ink">
                      <Icon size={15} className={color} />
                      <span className="text-[15px] font-extrabold tracking-tight">{title}</span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-slate-500">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <MedicalScene />
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-teal-200/60 pt-3">
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {["Patient-first care", "Trusted specialists", "Privacy focused"].map((item) => (
              <span key={item} className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-600">
                <Check size={11} strokeWidth={3} className="text-emerald-600" />
                {item}
              </span>
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-[10px] text-slate-500">
            <ShieldCheck size={12} />
            Your Health, Our Priority.
          </p>
        </div>
      </div>
    </aside>
  );
}

/* ---------- Login form parts ---------- */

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

  const handleGoogleClick = async () => {
    if (loading) return;

    try {
      setLoading(true);

      const { error } = await signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (error) {
        notify.error(error.message || "Google sign-in failed.");
        setLoading(false);
      }
    } catch (error) {
      console.error("Google login error:", error);

      notify.error(
        error instanceof Error
          ? error.message
          : "Unable to continue with Google."
      );

      setLoading(false);
    }
  };

  return (
    <motion.button
      type="button"
      onClick={handleGoogleClick}
      disabled={loading}
      whileHover={reduceMotion ? undefined : { y: -2, scale: 1.01 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.2 }}
      className="flex h-12 w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white text-[12px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-600/10 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-teal-700" />
      ) : (
        <GoogleIcon />
      )}

      {loading ? "Connecting to Google..." : "Continue with Google"}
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
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within:text-teal-700"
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
        className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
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

/* ---------- Login page ---------- */

export default function LoginPage() {
  const router = useRouter();

  const reduceMotion = useReducedMotion();
  const shouldReduceMotion = reduceMotion ?? false;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      notify.error("Please enter a valid email address.");
      return;
    }

    if (!password || password.length < 6) {
      notify.error("Password must contain at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await signIn.email({
        email: normalizedEmail,
        password,
        rememberMe,
        callbackURL: "/",
      });

      if (error) {
        notify.error(
          error.message || "Invalid email or password. Please try again."
        );
        return;
      }

      if (!data) {
        notify.error("Login failed. Please try again.");
        return;
      }

      notify.success("Welcome back to CareSync!");

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Login error:", error);

      notify.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-surface via-surface to-brand-soft font-sans lg:grid lg:h-dvh lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_470px] lg:overflow-hidden xl:grid-cols-[minmax(0,1fr)_500px] 2xl:grid-cols-[minmax(0,1fr)_560px]">
      <HeroPanel />

      <header className="px-5 py-5 sm:px-8 lg:hidden">
        <BrandLogo />
        <p className="mt-3 max-w-sm text-[12px] leading-5 text-slate-600">
          Better healthcare, connected care. Welcome back to your healthcare journey.
        </p>
      </header>

      {/* RIGHT LOGIN CARD: only this area scrolls on laptop screens */}
      <motion.section
        initial={shouldReduceMotion ? false : { opacity: 0, x: 35 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.75, delay: 0.12, ease }}
        className="min-w-0 px-3 pb-6 sm:px-6 lg:h-dvh lg:min-h-0 lg:py-4 lg:pl-0 lg:pr-5"
      >
        <div className="relative mx-auto w-full max-w-[540px] overflow-hidden rounded-[2rem] border border-white bg-white/95 shadow-2xl shadow-teal-900/10 ring-1 ring-slate-900/[0.04] lg:h-full">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 z-10 h-1.5 bg-gradient-to-r from-ink via-brand-dark to-teal-300" />
          <div className="px-5 py-6 [scrollbar-color:#99F6E4_transparent] [scrollbar-width:thin] sm:px-8 lg:h-full lg:flex lg:flex-col lg:overflow-y-auto lg:overscroll-contain">
          <div className="mx-auto my-auto w-full max-w-[400px]">
          {/* HEADING */}

          <div className="mb-5">
            <div className="mb-2.5 flex items-center gap-2">
              <motion.span
                initial={{ width: 0 }}
                animate={{ width: 28 }}
                transition={{ duration: 0.5, delay: 0.5, ease }}
                className="h-[3px] rounded-full bg-teal-700"
              />

              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-teal-700">
                Welcome Back to CareSync
              </span>
            </div>

            <h1 className="text-[26px] font-extrabold tracking-tight text-ink sm:text-[29px]">
              Sign in to your account
            </h1>

            <p className="mt-1.5 max-w-sm text-[12px] leading-5 text-slate-500">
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
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 transition-colors duration-200 group-focus-within:text-teal-700"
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
                  className="text-[12px] font-bold text-ink"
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
                  className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-teal-700 focus:ring-teal-600"
                />

                <span className="text-[12px] text-slate-600">
                  Remember me
                </span>
              </label>

              <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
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
                className="group flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand-dark text-[13px] font-semibold text-white shadow-lg shadow-teal-900/20 transition hover:bg-brand-dark hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-600/30 disabled:cursor-not-allowed disabled:opacity-60"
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
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Or continue with
            </span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          {/* GOOGLE LOGIN */}

          <GoogleAuthButton reduceMotion={shouldReduceMotion} />

          {/* REGISTER LINK */}

          <div className="mt-5 border-t border-slate-100 pt-4 text-center">
            <p className="text-[12px] text-slate-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-teal-700 transition hover:text-teal-800 hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>

          {/* SECURITY FOOTER */}

          <div className="mt-4 flex items-center justify-center gap-2 text-center">
            <ShieldCheck size={13} className="shrink-0 text-teal-600" />

            <p className="text-[10px] text-slate-500">
              Your information is handled securely by CareSync.
            </p>
          </div>
          </div>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
