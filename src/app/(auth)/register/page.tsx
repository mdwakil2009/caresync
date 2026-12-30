  "use client";

  import Image from "next/image";
  import Link from "next/link";
  import { useRouter } from "next/navigation";
  import { useState, useRef, useEffect } from "react";
  import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
  import { notify } from "@/lib/toast";
  import { authClient, signIn, signUp } from "@/lib/auth-client";
  import type {
    InputHTMLAttributes,
    ChangeEvent,
    RefObject,
    FormEvent,
  } from "react";
  import type { LucideIcon } from "lucide-react";
  import {
    Eye,
    EyeOff,
    LockKeyhole,
    HeartPulse,
    BarChart3,
    Plus,
    ArrowRight,
    Award,
    CalendarDays,
    Check,
    ShieldCheck,
    Stethoscope,
    Users,
    UserRound,
    Mail,
    Phone,
    UploadCloud,
    User,
    X,
    ArrowLeft,
    BadgeCheck,
    BriefcaseBusiness,
    Building2,
    ChevronDown,
    FileText,
    MapPin,
    Wallet,
  } from "lucide-react";

  /* ---------- types ---------- */

  type UserRole = "User" | "Operator";

  type FormData = {
    name: string;
    email: string;
    phone: string;
    image: string;
    password: string;
    confirmPassword: string;
    degree: string;
    specialization: string;
    bmdcNumber: string;
    experience: string;
    consultationFee: string;
    clinicName: string;
    clinicAddress: string;
    bio: string;
  };

  const initialFormData: FormData = {
    name: "",
    email: "",
    phone: "",
    image: "",
    password: "",
    confirmPassword: "",
    degree: "",
    specialization: "",
    bmdcNumber: "",
    experience: "",
    consultationFee: "",
    clinicName: "",
    clinicAddress: "",
    bio: "",
  };

  const specializations = [
    "Cardiology",
    "Neurology",
    "Pediatrics",
    "Dermatology",
    "Orthopedics",
    "General Medicine",
  ];

  /* ---------- styles ---------- */

  const ease = [0.22, 1, 0.36, 1] as const;

  const fieldBase =
    "w-full rounded-2xl border border-slate-200 bg-slate-50/70 text-base text-ink shadow-sm shadow-slate-900/[0.02] outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-teal-300 hover:bg-white focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-600/10 [&:user-invalid]:border-rose-400 sm:text-[13px]";

  const inputClass = `h-12 px-3.5 font-medium ${fieldBase}`;

  const textareaClass = `min-h-[86px] resize-y px-3.5 py-3 ${fieldBase}`;

  const labelClass = "mb-1.5 block text-[12px] font-bold text-ink";

  const helperClass = "mt-1.5 text-[11px] leading-4 text-slate-500";

  const primaryButtonClass =
    "bg-brand-dark font-semibold text-white shadow-lg shadow-teal-900/20 transition hover:bg-brand-dark hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-600/30 disabled:cursor-not-allowed disabled:opacity-60";

  /* ---------- variants ---------- */

  function getVariants(reduceMotion: boolean | null) {
    const stepVariants = {
      initial: (stepDirection: number) => ({
        opacity: 0,
        x: reduceMotion ? 0 : stepDirection * 35,
        filter: reduceMotion ? "none" : "blur(5px)",
      }),

      animate: {
        opacity: 1,
        x: 0,
        filter: "blur(0px)",
        transition: {
          duration: reduceMotion ? 0 : 0.4,
          ease,
          staggerChildren: reduceMotion ? 0 : 0.045,
        },
      },

      exit: (stepDirection: number) => ({
        opacity: 0,
        x: reduceMotion ? 0 : stepDirection * -25,
        filter: reduceMotion ? "none" : "blur(4px)",
        transition: {
          duration: reduceMotion ? 0 : 0.2,
          ease,
        },
      }),
    };

    const fieldVariants = {
      initial: {
        opacity: 0,
        y: reduceMotion ? 0 : 12,
      },
      animate: {
        opacity: 1,
        y: 0,
        transition: {
          duration: reduceMotion ? 0 : 0.35,
          ease,
        },
      },
    };

    return { stepVariants, fieldVariants };
  }

  /* ---------- GoogleAuthButton ---------- */

  function GoogleIcon() {
    return (
      <svg viewBox="0 0 48 48" className="h-[19px] w-[19px]" aria-hidden="true">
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

  function GoogleAuthButton() {
    const [loading, setLoading] = useState(false);

    const handleGoogleClick = async () => {
      if (loading) return;

      setLoading(true);

      try {
        const { error } = await signIn.social({
          provider: "google",
          callbackURL: "/",
        });

        if (error) {
          throw new Error(error.message || "Google sign-in failed.");
        }
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Unable to continue with Google.";

        notify.error(message);
        setLoading(false);
      }
    };

    return (
      <motion.button
        type="button"
        onClick={handleGoogleClick}
        disabled={loading}
        whileHover={{ y: -2, scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2 }}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white text-[13px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-600/10 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-teal-700" />
        ) : (
          <GoogleIcon />
        )}

        {loading ? "Connecting..." : "Continue with Google"}
      </motion.button>
    );
  }

  /* ---------- PremiumInput ---------- */

  function PremiumInput({
    icon: Icon,
    className = "",
    ...props
  }: {
    icon: LucideIcon;
    className?: string;
  } & InputHTMLAttributes<HTMLInputElement>) {
    return (
      <div className="group relative">
        <Icon
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within:text-teal-700"
        />
        <input {...props} className={`${inputClass} pl-10 ${className}`} />
      </div>
    );
  }

  /* ---------- PasswordInput ---------- */

  function PasswordInput({
    id,
    label,
    value,
    onChange,
    visible,
    onToggle,
    helper,
    strength,
    showStrength,
    matchAgainst,
  }: {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    visible: boolean;
    onToggle: () => void;
    helper?: string;
    strength?: number;
    showStrength?: boolean;
    matchAgainst?: string;
  }) {
    return (
      <div>
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>

        <div className="relative">
          <PremiumInput
            id={id}
            icon={LockKeyhole}
            type={visible ? "text" : "password"}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            required
            minLength={6}
            pattern="(?=.*[A-Z])(?=.*[a-z]).{6,}"
            title="Password must contain at least 6 characters, including one uppercase and one lowercase letter."
            autoComplete="new-password"
            placeholder={
              id === "password"
                ? "Create a strong password"
                : "Confirm your password"
            }
            className="pr-11"
          />

          <button
            type="button"
            onClick={onToggle}
            aria-label={visible ? "Hide password" : "Show password"}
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

        {showStrength && (
          <div className="mt-2 flex items-center gap-3">
            <div className="flex flex-1 gap-1.5">
              {[1, 2, 3].map((bar) => (
                <motion.div
                  key={bar}
                  animate={{
                    backgroundColor:
                      (strength ?? 0) >= bar
                        ? bar === 3
                          ? "#14B8A6"
                          : "#2DD4BF"
                        : "#E2E8F0",
                  }}
                  transition={{ duration: 0.25 }}
                  className="h-1 flex-1 rounded-full"
                />
              ))}
            </div>

            <span className="min-w-[85px] text-right text-[10px] font-medium text-slate-400">
              {!value
                ? "Password strength"
                : strength === 3
                  ? "Strong"
                  : strength === 2
                    ? "Medium"
                    : "Weak"}
            </span>
          </div>
        )}

        {helper && <p className={helperClass}>{helper}</p>}

        {showStrength && (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {[
              { label: "6+ characters", met: value.length >= 6 },
              { label: "Uppercase letter", met: /[A-Z]/.test(value) },
              { label: "Lowercase letter", met: /[a-z]/.test(value) },
            ].map((rule) => (
              <li
                key={rule.label}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  rule.met
                    ? "border-teal-200 bg-teal-50 text-teal-800"
                    : "border-slate-200 text-slate-500"
                }`}
              >
                <Check size={11} strokeWidth={3} aria-hidden="true" className={rule.met ? "" : "opacity-30"} />
                {rule.label}
                <span className="sr-only">{rule.met ? ": met" : ": not met"}</span>
              </li>
            ))}
          </ul>
        )}

        {matchAgainst !== undefined && value && (
          <p
            aria-live="polite"
            className={`mt-1.5 flex items-center gap-1 text-[11px] font-semibold ${
              value === matchAgainst ? "text-teal-700" : "text-rose-600"
            }`}
          >
            {value === matchAgainst ? <Check size={12} aria-hidden="true" /> : <X size={12} aria-hidden="true" />}
            {value === matchAgainst ? "Passwords match" : "Passwords do not match yet"}
          </p>
        )}
      </div>
    );
  }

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

  /* ---------- MobileBrand ---------- */

  function MobileBrand() {
    return (
      <header className="px-5 py-5 sm:px-8 lg:hidden">
        <BrandLogo />
        <p className="mt-3 max-w-sm text-[12px] leading-5 text-slate-600">
          Better healthcare, connected care. Your journey towards quality
          healthcare starts here.
        </p>
      </header>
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
      <svg
        viewBox="0 0 360 520"
        className={className}
        role="img"
        aria-label="Healthcare professional"
        preserveAspectRatio="xMidYMax meet"
      >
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
        <path
          d="M150 208q30 24 60 0v14q-30 22-60 0z"
          fill="#C9805C"
          opacity=".35"
        />
        <path
          d="M36 520V330q4-64 66-80l48-20h60l48 20q62 16 66 80v190z"
          fill="url(#coat)"
        />
        <path d="M150 230l30 120 30-120-30 22z" fill="url(#shirt)" />
        <path
          d="M150 230l30 22-20 20-18-28zM210 230l-30 22 20 20 18-28z"
          fill="#E6F7F4"
        />
        <path d="M171 254h18l-4 14 9 68-14 18-14-18 9-68z" fill="#0F5C5A" />
        <path
          d="M148 232l-36 24 16 32-12 14 64 120-30-120zM212 232l36 24-16 32 12 14-64 120 30-120z"
          fill="#FFFFFF"
          stroke="#C5D6EE"
          strokeWidth="2"
        />

        {/* stethoscope */}
        <g fill="none" stroke="#33415C" strokeWidth="7" strokeLinecap="round">
          <path d="M137 238c-26 30-30 70-24 112" />
          <path d="M223 238c22 30 28 60 24 92" />
          <path d="M232 372c-4-30 4-42 15-42s20 14 15 42" strokeWidth="5" />
        </g>
        <circle
          cx="113"
          cy="362"
          r="17"
          fill="#8C9BB5"
          stroke="#33415C"
          strokeWidth="6"
        />
        <circle cx="113" cy="362" r="6" fill="#DCE5F2" />

        {/* crossed arms */}
        <path
          d="M46 368q-8 54 30 70l150-4 12-52-132 6-18-48z"
          fill="url(#coat)"
          stroke="#BFD2EC"
          strokeWidth="2"
        />
        <path
          d="M314 368q8 58-34 74l-156 8-14-46 134-20 30-40z"
          fill="url(#coat)"
          stroke="#BFD2EC"
          strokeWidth="2"
        />
        <path
          d="M238 388q26-14 42-2 6 10-8 14l8 6q0 12-20 14l-24 2z"
          fill="url(#skin)"
        />
        <path
          d="M110 404q-24-8-36 6-2 12 14 12-4 12 14 14l22-4z"
          fill="url(#skin)"
        />

        {/* head */}
        <g transform="translate(180 204) scale(.86) translate(-180 -204)">
          <ellipse cx="112" cy="136" rx="13" ry="19" fill="url(#skin)" />
          <ellipse cx="248" cy="136" rx="13" ry="19" fill="url(#skin)" />
          <path
            d="M112 112q0-70 68-70t68 70q0 56-24 82-20 22-44 22t-44-22q-24-26-24-82z"
            fill="url(#skin)"
          />
          <path
            d="M108 128q-16-70 30-92 28-26 74-12 44 4 46 48 0 30-10 56-2-42-22-60-36 18-82 6-24 12-24 54z"
            fill="url(#hair)"
          />
          <path
            d="M137 108q14-9 29-2M194 106q15-7 29 2"
            stroke="#3B2216"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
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
          <path
            d="M180 142q-9 21 2 22"
            stroke="#C9805C"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M160 180q20 14 40 0"
            fill="none"
            stroke="#A9533F"
            strokeWidth="4"
            strokeLinecap="round"
          />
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
      transition: {
        duration: 6,
        delay,
        repeat: Infinity,
        ease: "easeInOut" as const,
      },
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

          <Plus
            size={24}
            className="absolute left-4 top-[10%] text-teal-400"
            aria-hidden="true"
          />

          <motion.div
            {...float(0)}
            aria-hidden="true"
            className={`${card} right-0 top-[18%] flex items-center gap-2.5 p-2.5 pr-4`}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
              <HeartPulse size={19} />
            </span>
            <span>
              <span className="block text-[10px] font-medium text-slate-500">
                Heart Rate
              </span>
              <span className="text-[16px] font-extrabold text-ink">
                72 <small className="text-[10px]">bpm</small>
              </span>
            </span>
          </motion.div>

          <motion.div
            {...float(1.5)}
            aria-hidden="true"
            className={`${card} left-0 top-[34%] w-32 p-2.5`}
          >
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-ink">
              <BarChart3 size={13} className="text-teal-700" />
              Health Stats
            </p>
            <svg viewBox="0 0 140 44" className="mt-1 w-full">
              <path
                d="M2 36C18 8 34 16 46 27s26 14 40-2 26 4 34-3 10-14 18-19"
                fill="none"
                stroke="#0F766E"
                strokeWidth="3"
                strokeLinecap="round"
              />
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
      description: "Schedule consultations in just a few clicks.",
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
    {
      icon: Users,
      title: "Care",
      text: "Patient focused",
      color: "text-teal-700",
    },
    {
      icon: Award,
      title: "Trust",
      text: "Verified experts",
      color: "text-teal-600",
    },
    {
      icon: ShieldCheck,
      title: "Secure",
      text: "Privacy focused",
      color: "text-amber-500",
    },
  ];

  function HeroPanel({ role }: { role: UserRole }) {
    const reduceMotion = useReducedMotion();

    return (
      <aside className="relative hidden min-h-0 overflow-hidden lg:flex lg:h-dvh lg:flex-col">
        {/* soft background: two glows and a fine dot grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgb(15_92_90/0.14)_1px,transparent_0)] [background-size:22px_22px] [mask-image:linear-gradient(135deg,black,transparent_55%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-cyan-100/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 right-1/4 h-96 w-96 rounded-full bg-teal-200/40 blur-3xl"
        />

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

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={role}
                    initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35, ease }}
                  >
                    <h2 className="text-[clamp(28px,min(3vw,5.6vh),50px)] font-extrabold leading-[1.06] tracking-[-0.04em] text-ink">
                      {role === "User" ? (
                        <>
                          Your health.
                          <br />
                          Your journey.
                          <br />
                          <span className="bg-gradient-to-r from-teal-900 via-teal-700 to-teal-500 bg-clip-text text-transparent">
                            Better connected.
                          </span>
                        </>
                      ) : (
                        <>
                          Your expertise.
                          <br />
                          Their health.
                          <br />
                          <span className="bg-gradient-to-r from-teal-900 via-teal-700 to-teal-500 bg-clip-text text-transparent">
                            One better future.
                          </span>
                        </>
                      )}
                    </h2>
                    <p className="mt-3 max-w-[350px] text-[12.5px] leading-[1.65] text-slate-600 [@media(max-height:700px)]:mt-2">
                      {role === "User"
                        ? "Discover trusted healthcare professionals, schedule appointments and manage your healthcare journey with confidence."
                        : "Bring your medical expertise closer to patients. Build your professional profile and make quality healthcare more accessible."}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-4 divide-y divide-slate-100 rounded-2xl border border-white bg-white/75 px-3.5 shadow-[0_18px_45px_-20px_rgba(15,92,90,0.28)] backdrop-blur-xl [@media(max-height:700px)]:mt-3">
                  {features.map(({ icon: Icon, title, description }) => (
                    <div
                      key={title}
                      className="group flex items-center gap-3 py-2.5 [@media(max-height:700px)]:py-1.5"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-dark to-teal-500 text-white shadow-md shadow-teal-600/25">
                        <Icon size={17} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[13px] font-bold text-ink">
                          {title}
                        </h3>
                        <p className="text-[11px] leading-4 text-slate-500">
                          {description}
                        </p>
                      </div>
                      <ArrowRight
                        size={14}
                        className="shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-teal-700"
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-3 divide-x divide-teal-200/70 [@media(max-height:700px)]:mt-3">
                  {stats.map(({ icon: Icon, title, text, color }) => (
                    <div key={title} className="px-3 first:pl-1">
                      <div className="flex items-center gap-1.5 text-ink">
                        <Icon size={15} className={color} />
                        <span className="text-[15px] font-extrabold tracking-tight">
                          {title}
                        </span>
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
              {[
                "Patient-first care",
                "Trusted specialists",
                "Privacy focused",
              ].map((item) => (
                <span
                  key={item}
                  className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-600"
                >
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

  /* ---------- RoleSelector ---------- */

  function RoleSelector({
    role,
    handleRoleChange,
  }: {
    role: UserRole;
    handleRoleChange: (role: UserRole) => void;
  }) {
    const reduceMotion = useReducedMotion();

    return (
      <div className="mb-4">
        <p className={labelClass}>Choose your account type</p>

        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-100/80 p-1">
          <motion.button
            type="button"
            onClick={() => handleRoleChange("User")}
            aria-pressed={role === "User"}
            whileHover={reduceMotion ? undefined : { y: -1 }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className={`group flex min-w-0 items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all duration-200 sm:gap-3 ${
              role === "User"
                ? "border-teal-200 bg-white shadow-md shadow-teal-600/15"
                : "border-transparent hover:bg-white/70"
            }`}
          >
            <motion.div
              animate={{
                scale: role === "User" ? 1 : 0.95,
              }}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                role === "User"
                  ? "bg-teal-700 text-white"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              <UserRound size={18} />
            </motion.div>

            <div className="min-w-0 flex-1">
              <p
                className={`text-[12px] font-bold ${
                  role === "User" ? "text-teal-800" : "text-slate-700"
                }`}
              >
                Patient
              </p>
              <p className="mt-0.5 text-[11px] leading-tight text-slate-500">
                Find doctors
              </p>
            </div>

            <AnimatePresence>
              {role === "User" && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.18 }}
                >
                  <Check size={15} className="shrink-0 text-teal-700" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <motion.button
            type="button"
            onClick={() => handleRoleChange("Operator")}
            aria-pressed={role === "Operator"}
            whileHover={reduceMotion ? undefined : { y: -1 }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className={`group flex min-w-0 items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all duration-200 sm:gap-3 ${
              role === "Operator"
                ? "border-teal-200 bg-white shadow-md shadow-teal-600/15"
                : "border-transparent hover:bg-white/70"
            }`}
          >
            <motion.div
              animate={{
                scale: role === "Operator" ? 1 : 0.95,
              }}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                role === "Operator"
                  ? "bg-teal-700 text-white"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              <Stethoscope size={18} />
            </motion.div>

            <div className="min-w-0 flex-1">
              <p
                className={`text-[12px] font-bold ${
                  role === "Operator" ? "text-teal-800" : "text-slate-700"
                }`}
              >
                Doctor
              </p>
              <p className="mt-0.5 text-[11px] leading-tight text-slate-500">
                Join as expert
              </p>
            </div>

            <AnimatePresence>
              {role === "Operator" && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.18 }}
                >
                  <Check size={15} className="shrink-0 text-teal-700" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    );
  }

  /* ---------- DoctorProgress ---------- */

  function DoctorProgress({
    role,
    currentStep,
    registrationProgress,
  }: {
    role: UserRole;
    currentStep: number;
    registrationProgress: number;
  }) {
    return (
      <AnimatePresence initial={false}>
        {role === "Operator" && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -8 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -8 }}
            transition={{ duration: 0.3, ease }}
            className="mb-4 overflow-hidden"
          >
            <div className="mb-2 flex items-center justify-between">
              <div>
                <p className="text-[12px] font-bold text-slate-800">
                  {currentStep === 1
                    ? "Account Information"
                    : "Professional Information"}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Step {currentStep} of 2
                </p>
              </div>

              <motion.span
                key={registrationProgress}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-[12px] font-bold text-teal-700"
              >
                {registrationProgress}%
              </motion.span>
            </div>

            <div
              className="h-1.5 overflow-hidden rounded-full bg-slate-100"
              aria-label={`Registration progress: ${registrationProgress}%`}
            >
              <motion.div
                initial={false}
                animate={{
                  width: `${registrationProgress}%`,
                }}
                transition={{
                  type: "spring",
                  stiffness: 120,
                  damping: 20,
                }}
                className="h-full rounded-full bg-gradient-to-r from-brand-dark to-teal-400"
              />
            </div>

            <div className="mt-2 flex justify-between text-[10px] font-medium">
              <span
                className={currentStep === 1 ? "text-teal-700" : "text-teal-600"}
              >
                Account details
              </span>
              <span
                className={
                  registrationProgress === 100
                    ? "text-teal-600"
                    : currentStep === 2
                      ? "text-teal-700"
                      : "text-slate-400"
                }
              >
                Professional details
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  /* ---------- AccountForm ---------- */

  type AccountFormProps = {
    role: UserRole;
    formData: FormData;
    updateField: (field: keyof FormData, value: string) => void;
    fieldVariants: ReturnType<typeof getVariants>["fieldVariants"];
    reduceMotion: boolean | null;
    loading: boolean;
    passwordStrength: number;
    showPassword: boolean;
    setShowPassword: (value: boolean) => void;
    showConfirmPassword: boolean;
    setShowConfirmPassword: (value: boolean) => void;
    profileImageRef: RefObject<HTMLInputElement | null>;
    profileImagePreview: string;
    isImageUploading: boolean;
    handleProfileImageChange: (event: ChangeEvent<HTMLInputElement>) => void;
    removeProfileImage: () => void;
  };

  function AccountForm({
    role,
    formData,
    updateField,
    fieldVariants,
    reduceMotion,
    loading,
    passwordStrength,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    profileImageRef,
    profileImagePreview,
    isImageUploading,
    handleProfileImageChange,
    removeProfileImage,
  }: AccountFormProps) {
    return (
      <>
        <motion.div variants={fieldVariants}>
          <label className={labelClass}>
            Profile Photo{" "}
            <span className="font-normal text-slate-400">(Optional)</span>
          </label>

          <input
            ref={profileImageRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleProfileImageChange}
            className="sr-only"
            disabled={isImageUploading}
          />

          {!profileImagePreview ? (
            <button
              type="button"
              onClick={() => profileImageRef.current?.click()}
              disabled={isImageUploading}
              className="flex w-full items-center gap-3 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/80 p-3.5 text-left transition hover:border-teal-400 hover:bg-teal-50/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
                {isImageUploading ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-teal-200 border-t-teal-700" />
                ) : (
                  <UploadCloud size={20} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-slate-700">
                  {isImageUploading
                    ? "Uploading your photo..."
                    : "Upload your profile photo"}
                </p>

                <p className="mt-1 text-[11px] text-slate-500">
                  JPG, PNG or WEBP · Maximum 5MB
                </p>
              </div>

              {!isImageUploading && (
                <ArrowRight size={16} className="text-slate-400" />
              )}
            </button>
          ) : (
            <div className="flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50/70 p-3">
              <Image
                src={profileImagePreview}
                alt="Profile preview"
                width={48}
                height={48}
                unoptimized
                className="h-12 w-12 rounded-xl border border-white object-cover"
              />

              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-slate-700">
                  Profile photo uploaded
                </p>

                <p className="mt-1 truncate text-[10px] text-teal-700">
                  Image uploaded successfully
                </p>
              </div>

              <Check size={17} className="shrink-0 text-teal-600" />

              <button
                type="button"
                onClick={removeProfileImage}
                aria-label="Remove profile photo"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </motion.div>
        <motion.div variants={fieldVariants}>
          <label htmlFor="name" className={labelClass}>
            Full Name
          </label>

          <PremiumInput
            id="name"
            icon={User}
            type="text"
            name="name"
            required
            placeholder="Enter your full name"
            autoComplete="name"
            value={formData.name}
            onChange={(event) => updateField("name", event.target.value)}
          />
        </motion.div>

        <div className="grid gap-3 sm:grid-cols-2">
          <motion.div variants={fieldVariants}>
            <label htmlFor="email" className={labelClass}>
              Email Address
            </label>
            <PremiumInput
              id="email"
              icon={Mail}
              type="email"
              name="email"
              required
              placeholder="you@example.com"
              autoComplete="email"
              value={formData.email}
              onChange={(event) => updateField("email", event.target.value)}
            />
          </motion.div>

          <motion.div variants={fieldVariants}>
            <label htmlFor="phone" className={labelClass}>
              Phone Number
            </label>
            <PremiumInput
              id="phone"
              icon={Phone}
              type="tel"
              name="phone"
              placeholder="+880 1XXXXXXXXX"
              autoComplete="tel"
              value={formData.phone}
              onChange={(event) => updateField("phone", event.target.value)}
            />
          </motion.div>
        </div>

        <motion.div variants={fieldVariants}>
          <PasswordInput
            id="password"
            label="Password"
            value={formData.password}
            onChange={(value) => updateField("password", value)}
            visible={showPassword}
            onToggle={() => setShowPassword(!showPassword)}
            strength={passwordStrength}
            showStrength
          />
        </motion.div>

        <motion.div variants={fieldVariants}>
          <PasswordInput
            id="confirmPassword"
            label="Confirm Password"
            matchAgainst={formData.password}
            value={formData.confirmPassword}
            onChange={(value) => updateField("confirmPassword", value)}
            visible={showConfirmPassword}
            onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
          />
        </motion.div>

        <motion.div variants={fieldVariants} className="pt-2">
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={reduceMotion ? undefined : { y: -2, scale: 1.01 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className={`group flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-[13px] ${primaryButtonClass}`}
          >
            {role === "Operator" ? (
              "Continue to professional details"
            ) : loading ? (
              <>
                <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Creating account...
              </>
            ) : (
              "Create Patient Account"
            )}
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </motion.button>
        </motion.div>
      </>
    );
  }

  /* ---------- DoctorForm ---------- */

  type DoctorFormProps = {
    formData: FormData;
    updateField: (field: keyof FormData, value: string) => void;
    fieldVariants: ReturnType<typeof getVariants>["fieldVariants"];
    reduceMotion: boolean | null;
    loading: boolean;
    changeStep: (step: number) => void;
    specializationRef: RefObject<HTMLDivElement | null>;
    isSpecializationOpen: boolean;
    setIsSpecializationOpen: (value: boolean) => void;
  };

  function DoctorForm({
    formData,
    updateField,
    fieldVariants,
    reduceMotion,
    loading,
    changeStep,
    specializationRef,
    isSpecializationOpen,
    setIsSpecializationOpen,
  }: DoctorFormProps) {
    return (
      <>
        <motion.div variants={fieldVariants}>
          <label htmlFor="degree" className={labelClass}>
            Medical Degree
          </label>
          <PremiumInput
            id="degree"
            icon={FileText}
            type="text"
            name="degree"
            required
            placeholder="e.g. MBBS, FCPS, MD"
            value={formData.degree}
            onChange={(event) => updateField("degree", event.target.value)}
          />
        </motion.div>

        <motion.div variants={fieldVariants}>
          <div ref={specializationRef} className="relative">
            <label id="specialization-label" className={labelClass}>
              Specialization
            </label>

            <button
              type="button"
              onClick={() => setIsSpecializationOpen(!isSpecializationOpen)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setIsSpecializationOpen(false);
                }
              }}
              aria-expanded={isSpecializationOpen}
              aria-haspopup="listbox"
              aria-labelledby="specialization-label"
              className={`flex h-12 w-full items-center justify-between rounded-2xl border px-3.5 text-left text-base sm:text-[13px] outline-none transition focus-visible:ring-4 focus-visible:ring-teal-600/10 ${
                isSpecializationOpen
                  ? "border-teal-600 bg-white"
                  : "border-slate-200 bg-white hover:border-teal-200"
              }`}
            >
              <span
                className={
                  formData.specialization
                    ? "font-medium text-slate-800"
                    : "text-slate-400"
                }
              >
                {formData.specialization || "Select specialization"}
              </span>

              <ChevronDown
                size={16}
                className={`text-slate-400 transition-transform ${
                  isSpecializationOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {isSpecializationOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -7, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -7, scale: 0.98 }}
                  transition={{ duration: 0.16, ease }}
                  role="listbox"
                  aria-labelledby="specialization-label"
                  className="absolute left-0 top-full z-30 mt-2 max-h-56 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10"
                >
                  {specializations.map((item, index) => (
                    <motion.button
                      key={item}
                      type="button"
                      role="option"
                      aria-selected={formData.specialization === item}
                      initial={reduceMotion ? false : { opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: reduceMotion ? 0 : index * 0.025,
                        ease,
                      }}
                      onClick={() => {
                        updateField("specialization", item);
                        setIsSpecializationOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-[13px] transition ${
                        formData.specialization === item
                          ? "bg-teal-50 font-semibold text-teal-800"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {item}
                      {formData.specialization === item && <Check size={15} />}
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div variants={fieldVariants}>
          <label htmlFor="bmdcNumber" className={labelClass}>
            BMDC Registration Number
          </label>
          <PremiumInput
            id="bmdcNumber"
            icon={BadgeCheck}
            type="text"
            name="bmdcNumber"
            required
            placeholder="Enter BMDC registration number"
            value={formData.bmdcNumber}
            onChange={(event) => updateField("bmdcNumber", event.target.value)}
          />
        </motion.div>

        <motion.div variants={fieldVariants} className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="experience" className={labelClass}>
              Experience (Years)
            </label>
            <PremiumInput
              id="experience"
              icon={BriefcaseBusiness}
              type="number"
              name="experience"
              required
              min="0"
              placeholder="e.g. 5"
              value={formData.experience}
              onChange={(event) => updateField("experience", event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="consultationFee" className={labelClass}>
              Fee (৳)
            </label>
            <PremiumInput
              id="consultationFee"
              icon={Wallet}
              type="number"
              name="consultationFee"
              required
              min="0"
              placeholder="e.g. 800"
              value={formData.consultationFee}
              onChange={(event) =>
                updateField("consultationFee", event.target.value)
              }
            />
          </div>
        </motion.div>

        <motion.div variants={fieldVariants}>
          <label htmlFor="clinicName" className={labelClass}>
            Clinic / Hospital Name
          </label>
          <PremiumInput
            id="clinicName"
            icon={Building2}
            type="text"
            name="clinicName"
            required
            placeholder="Enter clinic or hospital name"
            value={formData.clinicName}
            onChange={(event) => updateField("clinicName", event.target.value)}
          />
        </motion.div>

        <motion.div variants={fieldVariants}>
          <label htmlFor="clinicAddress" className={labelClass}>
            Clinic Address
          </label>
          <div className="group relative">
            <MapPin
              size={16}
              className="pointer-events-none absolute left-3.5 top-3 text-slate-400 transition-colors group-focus-within:text-teal-700"
            />
            <textarea
              id="clinicAddress"
              name="clinicAddress"
              required
              rows={2}
              placeholder="Enter your clinic or hospital address"
              className={`${textareaClass} pl-10`}
              value={formData.clinicAddress}
              onChange={(event) =>
                updateField("clinicAddress", event.target.value)
              }
            />
          </div>
        </motion.div>

        <motion.div variants={fieldVariants}>
          <label htmlFor="bio" className={labelClass}>
            Professional Bio{" "}
            <span className="font-normal text-slate-400">(Optional)</span>
          </label>
          <textarea
            id="bio"
            name="bio"
            rows={2}
            placeholder="Describe your professional experience..."
            className={textareaClass}
            value={formData.bio}
            onChange={(event) => updateField("bio", event.target.value)}
          />
        </motion.div>

        <motion.div
          variants={fieldVariants}
          className="grid grid-cols-2 gap-3 pt-2"
        >
          <motion.button
            type="button"
            onClick={() => changeStep(1)}
            whileHover={reduceMotion ? undefined : { y: -1, scale: 1.01 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-[13px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-600/10"
          >
            <ArrowLeft size={16} />
            Back
          </motion.button>

          <motion.button
            type="submit"
            disabled={loading}
            whileHover={reduceMotion ? undefined : { y: -2, scale: 1.01 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            className={`flex h-12 items-center justify-center gap-2 rounded-2xl text-[12px] ${primaryButtonClass}`}
          >
            {loading ? "Please wait..." : "Submit Application"}
            <ArrowRight size={15} />
          </motion.button>
        </motion.div>
      </>
    );
  }

  /* ---------- Register page ---------- */

  export default function RegisterPage() {
    const router = useRouter();
    const reduceMotion = useReducedMotion();

    const [role, setRole] = useState<UserRole>("User");
    const [currentStep, setCurrentStep] = useState(1);
    const [direction, setDirection] = useState(1);

    const [formData, setFormData] = useState<FormData>(initialFormData);

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [isSpecializationOpen, setIsSpecializationOpen] = useState(false);

    const [formError, setFormError] = useState("");
    const [loading, setLoading] = useState(false);

    const formRef = useRef<HTMLFormElement>(null);
    const specializationRef = useRef<HTMLDivElement>(null);

    const [isImageUploading, setIsImageUploading] = useState(false);
    const [profileImagePreview, setProfileImagePreview] = useState("");

    const profileImageRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      if (!isSpecializationOpen) return;

      const closeOnOutsideClick = (event: PointerEvent) => {
        if (!specializationRef.current?.contains(event.target as Node)) {
          setIsSpecializationOpen(false);
        }
      };

      document.addEventListener("pointerdown", closeOnOutsideClick);
      return () =>
        document.removeEventListener("pointerdown", closeOnOutsideClick);
    }, [isSpecializationOpen]);

    const updateField = (field: keyof FormData, value: string) => {
      setFormData((previous) => ({
        ...previous,
        [field]: value,
      }));

      setFormError("");
    };

    const passwordStrength = [
      formData.password.length >= 6,
      /[A-Z]/.test(formData.password) && /[a-z]/.test(formData.password),
      /[0-9!@#$%^&*(),.?":{}|<>]/.test(formData.password),
    ].filter(Boolean).length;

    const professionalFields = [
      formData.degree.trim(),
      formData.specialization.trim(),
      formData.bmdcNumber.trim(),
      formData.experience.trim(),
      formData.consultationFee.trim(),
      formData.clinicName.trim(),
      formData.clinicAddress.trim(),
    ];

    const completedProfessionalFields =
      professionalFields.filter(Boolean).length;

    const registrationProgress =
      currentStep === 1
        ? 50
        : 50 +
          Math.round(
            (completedProfessionalFields / professionalFields.length) * 50,
          );

    const { stepVariants, fieldVariants } = getVariants(reduceMotion);

    const handleRoleChange = (selectedRole: UserRole) => {
      setRole(selectedRole);
      setCurrentStep(1);
      setDirection(-1);
      setFormError("");
      setIsSpecializationOpen(false);
    };

    const handleContinue = () => {
      if (!formRef.current?.reportValidity()) return;

      if (formData.password !== formData.confirmPassword) {
        setFormError("Passwords do not match.");
        notify.error("Passwords do not match.");
        return;
      }

      setFormError("");
      setDirection(1);
      setCurrentStep(2);
    };

    const changeStep = (step: number) => {
      setDirection(step > currentStep ? 1 : -1);
      setCurrentStep(step);
      setFormError("");
    };

    const handleProfileImageChange = async (
      event: ChangeEvent<HTMLInputElement>,
    ) => {
      const file = event.target.files?.[0];

      if (!file) return;

      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

      if (!allowedTypes.includes(file.type)) {
        notify.error("Please upload a JPG, PNG or WEBP image.");
        event.target.value = "";
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        notify.error("Image size must be under 5MB.");
        event.target.value = "";
        return;
      }

      const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

      if (!apiKey) {
        notify.error("ImgBB API key is missing.");
        event.target.value = "";
        return;
      }

      setIsImageUploading(true);

      try {
        const uploadData = new window.FormData();
        uploadData.append("image", file);

        const response = await fetch(
          `https://api.imgbb.com/1/upload?key=${apiKey}`,
          {
            method: "POST",
            body: uploadData,
          },
        );

        const result = await response.json();

        if (!response.ok || !result.success || !result.data?.url) {
          throw new Error(result.error?.message || "Image upload failed.");
        }

        const imageUrl = result.data.url;

        updateField("image", imageUrl);
        setProfileImagePreview(imageUrl);

        notify.success("Profile image uploaded successfully!");
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Unable to upload profile image.";

        notify.error(message);
        event.target.value = "";
      } finally {
        setIsImageUploading(false);
      }
    };

    const removeProfileImage = () => {
      updateField("image", "");
      setProfileImagePreview("");

      if (profileImageRef.current) {
        profileImageRef.current.value = "";
      }
    };

    const handleSubmit = async () => {
      if (!formRef.current?.reportValidity()) return;

      if (formData.password !== formData.confirmPassword) {
        setFormError("Passwords do not match.");
        notify.error("Passwords do not match.");
        return;
      }

      if (formData.password.length < 6) {
        setFormError("Password must contain at least 6 characters.");
        notify.error("Please enter a stronger password.");
        return;
      }

      if (
        !/[A-Z]/.test(formData.password) ||
        !/[a-z]/.test(formData.password)
      ) {
        setFormError(
          "Password must contain at least one uppercase and one lowercase letter.",
        );
        notify.error("Please enter a stronger password.");
        return;
      }

      if (role === "Operator") {
        if (!formData.specialization.trim()) {
          setFormError("Please select your specialization.");
          notify.error("Please select your specialization.");
          return;
        }

        if (
          !formData.degree.trim() ||
          !formData.bmdcNumber.trim() ||
          !formData.experience.trim() ||
          !formData.consultationFee.trim() ||
          !formData.clinicName.trim() ||
          !formData.clinicAddress.trim()
        ) {
          setFormError("Please complete all professional information.");
          notify.error("Please complete all required fields.");
          return;
        }
      }

      if (isImageUploading) {
        notify.error("Please wait until profile image upload finishes.");
        return;
      }

      setLoading(true);
      setFormError("");

      try {
        // Create account using Better Auth
        const { error } = await signUp.email({
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          phone: formData.phone.trim(),
          ...(formData.image.trim() ? { image: formData.image.trim() } : {}),
          callbackURL: "/",
        });

        if (error) {
          if (error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
            throw new Error(
              "An account with this email already exists. Please sign in instead.",
            );
          }

          throw new Error(error.message || "Registration failed.");
        }

        // Doctor registration
        if (role === "Operator") {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL;

          if (!apiUrl) {
            throw new Error("Backend API URL is missing.");
          }

          // Get JWT token (only needed for the Express backend)
          const { data, error: tokenError } = await authClient.token();

          if (tokenError || !data?.token) {
            throw new Error("Failed to generate authentication token.");
          }

          const token = data.token;

          const response = await fetch(`${apiUrl}/api/doctors/register`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              degree: formData.degree.trim(),
              specialization: formData.specialization.trim(),
              bmdcNumber: formData.bmdcNumber.trim(),
              experience: formData.experience,
              consultationFee: formData.consultationFee,
              clinicName: formData.clinicName.trim(),
              clinicAddress: formData.clinicAddress.trim(),
              bio: formData.bio.trim(),
            }),
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(
              result.message || "Doctor registration failed.",
            );
          }

          notify.success("Doctor application submitted successfully!", {
            description: "Your application is waiting for admin approval.",
          });

          router.replace("/");
          router.refresh();
          return;
        }

        // Patient registration
        notify.success("Account created successfully!", {
          description: "Welcome to CareSync.",
        });

        router.replace("/");
        router.refresh();
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.";

        setFormError(message);
        notify.error(message);
      } finally {
        setLoading(false);
      }
    };

    const handleSubmitEvent = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (loading) return;

      if (role === "Operator" && currentStep === 1) {
        handleContinue();
        return;
      }

      void handleSubmit();
    };

    const shared = {
      formData,
      updateField,
      fieldVariants,
      reduceMotion,
      loading,
    };

    return (
      <main className="min-h-screen bg-gradient-to-br from-surface via-surface to-brand-soft font-sans lg:grid lg:h-dvh lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_470px] lg:overflow-hidden xl:grid-cols-[minmax(0,1fr)_500px] 2xl:grid-cols-[minmax(0,1fr)_560px]">
        <HeroPanel role={role} />
        <MobileBrand />

        <motion.section
          initial={reduceMotion ? false : { opacity: 0, x: 35 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.75, delay: 0.12, ease }}
          className="min-w-0 px-3 pb-6 sm:px-6 lg:h-dvh lg:min-h-0 lg:py-4 lg:pl-0 lg:pr-5"
        >
          <div className="relative mx-auto w-full max-w-[540px] overflow-hidden rounded-[2rem] border border-white bg-white/95 shadow-2xl shadow-teal-900/10 ring-1 ring-slate-900/[0.04] lg:h-full">
            <div aria-hidden="true" className="absolute inset-x-0 top-0 z-10 h-1.5 bg-gradient-to-r from-ink via-brand-dark to-teal-300" />
            <div className="px-5 py-6 [scrollbar-color:#99F6E4_transparent] [scrollbar-width:thin] sm:px-8 lg:h-full lg:overflow-y-auto lg:overscroll-contain">
              {/* HEADING */}

              <div className="mb-4">
                <div className="mb-2 flex items-center gap-2">
                  <motion.span
                    initial={{ width: 0 }}
                    animate={{ width: 28 }}
                    transition={{ duration: 0.5, delay: 0.5, ease }}
                    className="h-[3px] rounded-full bg-teal-700"
                  />

                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-teal-700">
                    Welcome to CareSync
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={role}
                    initial={
                      reduceMotion
                        ? false
                        : { opacity: 0, y: 10, filter: "blur(4px)" }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                    }}
                    exit={{
                      opacity: 0,
                      y: -6,
                      filter: "blur(3px)",
                    }}
                    transition={{ duration: 0.3, ease }}
                  >
                    <h1 className="text-[26px] font-extrabold tracking-tight text-ink sm:text-[29px]">
                      {role === "User"
                        ? "Create your account"
                        : "Join as a specialist"}
                    </h1>

                    <p className="mt-1 text-[12px] leading-5 text-slate-500">
                      {role === "User"
                        ? "Create your patient account and take the first step towards better healthcare."
                        : "Create your professional profile and connect with patients who need your expertise."}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <RoleSelector
                role={role}
                handleRoleChange={handleRoleChange}
              />

              <DoctorProgress
                role={role}
                currentStep={currentStep}
                registrationProgress={registrationProgress}
              />

              <form
                ref={formRef}
                onSubmit={handleSubmitEvent}
                className="space-y-3"
              >
                <AnimatePresence mode="wait" custom={direction} initial={false}>
                  <motion.div
                    key={
                      role === "User" || currentStep === 1
                        ? "account-step"
                        : "professional-step"
                    }
                    custom={direction}
                    variants={stepVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="space-y-3"
                  >
                    {role === "User" || currentStep === 1 ? (
                      <AccountForm
                        {...shared}
                        role={role}
                        passwordStrength={passwordStrength}
                        showPassword={showPassword}
                        setShowPassword={setShowPassword}
                        showConfirmPassword={showConfirmPassword}
                        setShowConfirmPassword={setShowConfirmPassword}
                        profileImageRef={profileImageRef}
                        profileImagePreview={profileImagePreview}
                        isImageUploading={isImageUploading}
                        handleProfileImageChange={handleProfileImageChange}
                        removeProfileImage={removeProfileImage}
                      />
                    ) : (
                      <DoctorForm
                        {...shared}
                        changeStep={changeStep}
                        specializationRef={specializationRef}
                        isSpecializationOpen={isSpecializationOpen}
                        setIsSpecializationOpen={setIsSpecializationOpen}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </form>

              {/* ERROR MESSAGE */}

              <AnimatePresence>
                {formError && (
                  <motion.p
                    initial={{ opacity: 0, y: -7, height: 0 }}
                    animate={{
                      opacity: 1,
                      height: "auto",
                      y: 0,
                      x: reduceMotion ? 0 : [0, -3, 3, -2, 2, 0],
                    }}
                    exit={{ opacity: 0, y: -5, height: 0 }}
                    transition={{ duration: 0.3, ease }}
                    role="alert"
                    aria-live="polite"
                    className="mt-4 overflow-hidden rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-[12px] font-medium leading-5 text-rose-700"
                  >
                    {formError}
                  </motion.p>
                )}
              </AnimatePresence>

              {/* GOOGLE LOGIN */}

              <div className="mt-5">
                <div className="mb-4 flex items-center gap-3">
                  <span className="h-px flex-1 bg-slate-200" />

                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Or continue with
                  </span>

                  <span className="h-px flex-1 bg-slate-200" />
                </div>

                <GoogleAuthButton />
              </div>

              {/* LOGIN */}

              <div className="mt-4 text-center">
                <p className="text-[12px] text-slate-500">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="font-bold text-teal-700 transition hover:text-teal-800 hover:underline"
                  >
                    Sign in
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
        </motion.section>
      </main>
    );
  }