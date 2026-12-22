
"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type {
  ChangeEvent,
  FormEvent,
  InputHTMLAttributes,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  HeartPulse,
  UserRound,
  Stethoscope,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  ChevronDown,
  Check,
  UploadCloud,
  ArrowLeft,
  CalendarDays,
  Mail,
  Phone,
  LockKeyhole,
  User,
  FileText,
  Building2,
  MapPin,
  BriefcaseBusiness,
  Wallet,
  X,
  BadgeCheck,
  Award,
  Users,
  ShieldCheck as Shield,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";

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

const HERO_IMAGE =
  "https://images.unsplash.com/vector-1761644446701-751de8c95afe?q=80&w=2258&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";

const ease = [0.22, 1, 0.36, 1] as const;

const inputClass =
  "h-11 w-full rounded-xl border border-slate-200/90 bg-slate-50/80 px-3.5 text-[13px] font-medium text-slate-800 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

const textareaClass =
  "min-h-[82px] w-full resize-y rounded-xl border border-slate-200/90 bg-slate-50/80 px-3.5 py-3 text-[13px] text-slate-800 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

const labelClass =
  "mb-2 block text-[12px] font-semibold text-slate-700";

const helperClass =
  "mt-1.5 text-[10px] leading-4 text-slate-400";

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

function GoogleIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-[19px] w-[19px]"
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

function GoogleAuthButton() {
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
      whileHover={{ y: -2, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
      className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/10"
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
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within:text-blue-600"
      />
      <input
        {...props}
        className={`${inputClass} pl-10 ${className}`}
      />
    </div>
  );
}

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
                        ? "#0D9488"
                        : "#2563EB"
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
    </div>
  );
}

export default function RegisterPage() {
  const reduceMotion = useReducedMotion();

  const [role, setRole] = useState<UserRole>("User");
  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(1);

  const [formData, setFormData] =
    useState<FormData>(initialFormData);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [isSpecializationOpen, setIsSpecializationOpen] =
    useState(false);

  const [certificate, setCertificate] = useState<File | null>(null);
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const certificateRef = useRef<HTMLInputElement>(null);
  const specializationRef = useRef<HTMLDivElement>(null);

  const updateField = (field: keyof FormData, value: string) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setFormError("");
  };

  const passwordStrength = [
    formData.password.length >= 6,
    /[A-Z]/.test(formData.password) &&
      /[a-z]/.test(formData.password),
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
    certificate,
  ];

  const completedProfessionalFields =
    professionalFields.filter(Boolean).length;

  const registrationProgress =
    currentStep === 1
      ? 50
      : 50 +
        Math.round(
          (completedProfessionalFields /
            professionalFields.length) *
            50
        );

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
      toast.error("Passwords do not match.");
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

  const handleCertificateChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Please upload a PDF, JPG or PNG file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Certificate size must be under 5MB.");
      event.target.value = "";
      return;
    }

    setCertificate(file);
    setFormError("");
  };

  const removeCertificate = () => {
    setCertificate(null);

    if (certificateRef.current) {
      certificateRef.current.value = "";
    }
  };

  const formatFileSize = (size: number) =>
    size < 1024 * 1024
      ? `${(size / 1024).toFixed(0)} KB`
      : `${(size / (1024 * 1024)).toFixed(2)} MB`;

  const handleSubmit = async () => {
    if (!formRef.current?.reportValidity()) return;

    if (formData.password !== formData.confirmPassword) {
      setFormError("Passwords do not match.");
      toast.error("Passwords do not match.");
      return;
    }

    if (role === "Operator") {
      if (!formData.specialization) {
        setFormError("Please select your specialization.");
        toast.error("Please select your specialization.");
        return;
      }

      if (!certificate) {
        setFormError("Please upload your medical certificate.");
        toast.error("Medical certificate is required.");
        return;
      }
    }

    setLoading(true);
    setFormError("");

    try {
      // Authentication and backend registration
      // will be connected separately.

      await new Promise((resolve) => setTimeout(resolve, 400));

      toast.success("Form validated successfully.", {
        description:
          "Registration API and authentication are not connected yet.",
      });

      setFormError(
        "Your information is ready. Registration submission will be connected later."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitEvent = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (role === "Operator" && currentStep === 1) {
      handleContinue();
      return;
    }

    void handleSubmit();
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#F3F6FB] font-sans lg:grid lg:h-screen lg:min-h-0 lg:grid-cols-[0.9fr_1.1fr] lg:overflow-hidden">
      {/* LEFT HERO PANEL */}

      <motion.aside
        initial={reduceMotion ? false : { opacity: 0, x: -35 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{
          duration: 0.75,
          ease,
        }}
        className="relative hidden h-screen min-h-0 overflow-hidden lg:sticky lg:top-0 lg:flex"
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
            reduceMotion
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
            reduceMotion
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
            initial={reduceMotion ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2, ease }}
          >
            <Link href="/" className="flex w-fit items-center gap-3">
              <motion.div
                whileHover={reduceMotion ? undefined : { rotate: -8, scale: 1.08 }}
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

          {/* MAIN HERO CONTENT */}

          <div className="flex min-h-0 flex-1 flex-col justify-center py-4 xl:py-5">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 15, scale: 0.96 }}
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

            <AnimatePresence mode="wait">
              <motion.div
                key={role}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 22, filter: "blur(8px)" }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                }}
                exit={{
                  opacity: 0,
                  y: -15,
                  filter: "blur(5px)",
                }}
                transition={{ duration: 0.5, ease }}
              >
                <h2 className="text-[clamp(29px,3vw,44px)] font-bold leading-[1.08] tracking-[-0.035em] text-white 2xl:text-[48px]">
                  {role === "User" ? (
                    <>
                      Your health.
                      <br />
                      Your journey.
                      <br />
                      <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-teal-300 bg-clip-text text-transparent">
                        Better connected.
                      </span>
                    </>
                  ) : (
                    <>
                      Your expertise.
                      <br />
                      Their health.
                      <br />
                      <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-teal-300 bg-clip-text text-transparent">
                        One better future.
                      </span>
                    </>
                  )}
                </h2>

                <p className="mt-3 max-w-[420px] text-[11px] leading-5 text-blue-100/80 xl:mt-4 xl:text-[13px] xl:leading-6">
                  {role === "User"
                    ? "Discover trusted healthcare professionals, schedule appointments and manage your healthcare journey with confidence."
                    : "Bring your medical expertise closer to patients. Build your professional profile and make quality healthcare more accessible."}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* FEATURES */}

            <div className="mt-5 space-y-2 xl:mt-6 xl:space-y-2.5">
              {features.map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.title}
                    initial={
                      reduceMotion ? false : { opacity: 0, y: 18 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: reduceMotion ? 0 : 0.45 + index * 0.12,
                      ease,
                    }}
                    whileHover={
                      reduceMotion
                        ? undefined
                        : { x: 6, scale: 1.015 }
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
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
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
                  <Shield size={16} className="text-amber-300" />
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
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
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
        initial={reduceMotion ? false : { opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease }}
        className="relative overflow-hidden bg-[#102D63] px-5 py-5 sm:px-8 lg:hidden"
      >
        <motion.div
          animate={
            reduceMotion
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

        <p className="relative mt-3 max-w-sm text-[11px] leading-5 text-blue-100/80">
          Better healthcare, connected care. Your journey towards quality healthcare starts here.
        </p>
      </motion.header>

      {/* RIGHT REGISTER PANEL */}

      <motion.section
        initial={reduceMotion ? false : { opacity: 0, x: 35 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{
          duration: 0.75,
          delay: 0.12,
          ease,
        }}
        className="relative flex min-h-screen min-w-0 flex-col overflow-x-hidden bg-white px-4 py-7 sm:px-7 md:px-10 lg:h-screen lg:min-h-0 lg:overflow-y-auto lg:px-8 lg:py-6 xl:px-12 2xl:px-14"
      >
        <motion.div
          animate={
            reduceMotion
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
            reduceMotion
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
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.6,
            delay: 0.25,
            ease,
          }}
          className="relative mx-auto my-auto w-full max-w-[440px] py-2"
        >
          {/* HEADING */}

          <div className="mb-5">
            <div className="mb-3 flex items-center gap-2">
              <motion.span
                initial={{ width: 0 }}
                animate={{ width: 28 }}
                transition={{ duration: 0.5, delay: 0.5, ease }}
                className="h-[3px] rounded-full bg-blue-600"
              />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">
                Welcome to CareSync
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={role}
                initial={
                  reduceMotion ? false : { opacity: 0, y: 10, filter: "blur(4px)" }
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
                <h1 className="text-[26px] font-bold tracking-tight text-slate-900 sm:text-[30px]">
                  {role === "User"
                    ? "Create your account"
                    : "Join as a specialist"}
                </h1>

                <p className="mt-2 max-w-sm text-[12px] leading-6 text-slate-500">
                  {role === "User"
                    ? "Create your patient account and take the first step towards better healthcare."
                    : "Create your professional profile and connect with patients who need your expertise."}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ROLE SELECTION */}

          <div className="mb-5">
            <p className={labelClass}>Choose your account type</p>

            <div className="grid grid-cols-2 gap-3">
              <motion.button
                type="button"
                onClick={() => handleRoleChange("User")}
                aria-pressed={role === "User"}
                whileHover={
                  reduceMotion ? undefined : { y: -3, scale: 1.015 }
                }
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                transition={{ duration: 0.2 }}
                className={`group flex min-w-0 items-center gap-2.5 rounded-xl border p-3 text-left transition-all duration-200 sm:gap-3 ${
                  role === "User"
                    ? "border-blue-500 bg-blue-50/70 shadow-md shadow-blue-500/10"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <motion.div
                  animate={{
                    scale: role === "User" ? 1 : 0.95,
                  }}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    role === "User"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <UserRound size={18} />
                </motion.div>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-[12px] font-bold ${
                      role === "User" ? "text-blue-700" : "text-slate-700"
                    }`}
                  >
                    Patient
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-slate-400">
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
                      <Check size={15} className="shrink-0 text-blue-600" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              <motion.button
                type="button"
                onClick={() => handleRoleChange("Operator")}
                aria-pressed={role === "Operator"}
                whileHover={
                  reduceMotion ? undefined : { y: -3, scale: 1.015 }
                }
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                transition={{ duration: 0.2 }}
                className={`group flex min-w-0 items-center gap-2.5 rounded-xl border p-3 text-left transition-all duration-200 sm:gap-3 ${
                  role === "Operator"
                    ? "border-blue-500 bg-blue-50/70 shadow-md shadow-blue-500/10"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <motion.div
                  animate={{
                    scale: role === "Operator" ? 1 : 0.95,
                  }}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    role === "Operator"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <Stethoscope size={18} />
                </motion.div>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-[12px] font-bold ${
                      role === "Operator" ? "text-blue-700" : "text-slate-700"
                    }`}
                  >
                    Doctor
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-slate-400">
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
                      <Check size={15} className="shrink-0 text-blue-600" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </div>

          {/* DOCTOR PROGRESS */}

          <AnimatePresence initial={false}>
            {role === "Operator" && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -8 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -8 }}
                transition={{ duration: 0.3, ease }}
                className="mb-5 overflow-hidden"
              >
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <p className="text-[12px] font-bold text-slate-800">
                      {currentStep === 1
                        ? "Account Information"
                        : "Professional Information"}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      Step {currentStep} of 2
                    </p>
                  </div>

                  <motion.span
                    key={registrationProgress}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[12px] font-bold text-blue-600"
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
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-teal-500"
                  />
                </div>

                <div className="mt-2 flex justify-between text-[10px] font-medium">
                  <span
                    className={
                      currentStep === 1 ? "text-blue-600" : "text-teal-600"
                    }
                  >
                    Account details
                  </span>
                  <span
                    className={
                      registrationProgress === 100
                        ? "text-teal-600"
                        : currentStep === 2
                          ? "text-blue-600"
                          : "text-slate-400"
                    }
                  >
                    Professional details
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* FORM */}

          <form
            ref={formRef}
            onSubmit={handleSubmitEvent}
            className="space-y-3.5"
          >
            <AnimatePresence
              mode="wait"
              custom={direction}
              initial={false}
            >
              {role === "User" || currentStep === 1 ? (
                <motion.div
                  key="account-step"
                  custom={direction}
                  variants={stepVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="space-y-3.5"
                >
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
                      minLength={2}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      value={formData.name}
                      onChange={(event) =>
                        updateField("name", event.target.value)
                      }
                    />
                  </motion.div>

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
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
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
                      onChange={(event) =>
                        updateField("phone", event.target.value)
                      }
                    />
                  </motion.div>

                  <motion.div variants={fieldVariants}>
                    <label htmlFor="image" className={labelClass}>
                      Profile Image URL{" "}
                      <span className="font-normal text-slate-400">
                        (Optional)
                      </span>
                    </label>
                    <PremiumInput
                      id="image"
                      icon={UserRound}
                      type="url"
                      name="image"
                      placeholder="https://example.com/profile.jpg"
                      value={formData.image}
                      onChange={(event) =>
                        updateField("image", event.target.value)
                      }
                    />
                  </motion.div>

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
                      helper="At least 6 characters, one uppercase and one lowercase letter."
                    />
                  </motion.div>

                  <motion.div variants={fieldVariants}>
                    <PasswordInput
                      id="confirmPassword"
                      label="Confirm Password"
                      value={formData.confirmPassword}
                      onChange={(value) =>
                        updateField("confirmPassword", value)
                      }
                      visible={showConfirmPassword}
                      onToggle={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    />
                  </motion.div>

                  <motion.div variants={fieldVariants} className="pt-2">
                    <motion.button
                      type="submit"
                      disabled={loading}
                      whileHover={
                        reduceMotion ? undefined : { y: -2, scale: 1.01 }
                      }
                      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                      className="group flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1746A2] text-[13px] font-semibold text-white shadow-lg shadow-blue-900/15 transition-all duration-200 hover:bg-[#123B8C] hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {role === "Operator"
                        ? "Continue to professional details"
                        : "Create Patient Account"}
                      <ArrowRight
                        size={16}
                        className="transition-transform duration-200 group-hover:translate-x-1"
                      />
                    </motion.button>
                  </motion.div>
                </motion.div>
              ) : (
                <motion.div
                  key="professional-step"
                  custom={direction}
                  variants={stepVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="space-y-3.5"
                >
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
                      onChange={(event) =>
                        updateField("degree", event.target.value)
                      }
                    />
                  </motion.div>

                  <motion.div variants={fieldVariants}>
                    <div ref={specializationRef} className="relative">
                      <label
                        id="specialization-label"
                        className={labelClass}
                      >
                        Specialization
                      </label>

                      <button
                        type="button"
                        onClick={() =>
                          setIsSpecializationOpen(!isSpecializationOpen)
                        }
                        onKeyDown={(event) => {
                          if (event.key === "Escape") {
                            setIsSpecializationOpen(false);
                          }
                        }}
                        aria-expanded={isSpecializationOpen}
                        aria-haspopup="listbox"
                        aria-labelledby="specialization-label"
                        className={`flex h-11 w-full items-center justify-between rounded-xl border px-3.5 text-left text-[13px] outline-none transition focus-visible:ring-4 focus-visible:ring-blue-500/10 ${
                          isSpecializationOpen
                            ? "border-blue-500 bg-white"
                            : "border-slate-200 bg-slate-50/80 hover:border-slate-300"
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
                                aria-selected={
                                  formData.specialization === item
                                }
                                initial={
                                  reduceMotion ? false : { opacity: 0, x: -6 }
                                }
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
                                    ? "bg-blue-50 font-semibold text-blue-700"
                                    : "text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                {item}
                                {formData.specialization === item && (
                                  <Check size={15} />
                                )}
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
                      onChange={(event) =>
                        updateField("bmdcNumber", event.target.value)
                      }
                    />
                  </motion.div>

                  <motion.div
                    variants={fieldVariants}
                    className="grid grid-cols-2 gap-3"
                  >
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
                        onChange={(event) =>
                          updateField("experience", event.target.value)
                        }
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
                      onChange={(event) =>
                        updateField("clinicName", event.target.value)
                      }
                    />
                  </motion.div>

                  <motion.div variants={fieldVariants}>
                    <label htmlFor="clinicAddress" className={labelClass}>
                      Clinic Address
                    </label>
                    <div className="group relative">
                      <MapPin
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-3 text-slate-400 transition-colors group-focus-within:text-blue-600"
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
                      <span className="font-normal text-slate-400">
                        (Optional)
                      </span>
                    </label>
                    <textarea
                      id="bio"
                      name="bio"
                      rows={2}
                      placeholder="Describe your professional experience..."
                      className={textareaClass}
                      value={formData.bio}
                      onChange={(event) =>
                        updateField("bio", event.target.value)
                      }
                    />
                  </motion.div>

                  <motion.div variants={fieldVariants}>
                    <label htmlFor="certificate" className={labelClass}>
                      Medical Certificate / License
                    </label>

                    <input
                      ref={certificateRef}
                      id="certificate"
                      type="file"
                      name="certificate"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleCertificateChange}
                      className="sr-only"
                    />

                    {!certificate ? (
                      <label
                        htmlFor="certificate"
                        className="group flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-3.5 transition-all hover:border-blue-400 hover:bg-blue-50/40 focus-within:ring-4 focus-within:ring-blue-500/10"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                          <UploadCloud size={20} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[12px] font-semibold text-slate-700">
                            Upload your certificate
                          </p>
                          <p className="mt-1 text-[10px] text-slate-400">
                            PDF, JPG or PNG · Maximum 5MB
                          </p>
                        </div>
                        <ArrowRight size={16} className="text-slate-400" />
                      </label>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.25, ease }}
                        className="flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50/70 p-3"
                      >
                        <FileText
                          size={20}
                          className="shrink-0 text-teal-700"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12px] font-semibold text-slate-700">
                            {certificate.name}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {formatFileSize(certificate.size)}
                          </p>
                        </div>
                        <Check size={16} className="shrink-0 text-teal-600" />
                        <button
                          type="button"
                          onClick={removeCertificate}
                          aria-label="Remove certificate"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                        >
                          <X size={16} />
                        </button>
                      </motion.div>
                    )}

                    <p className={helperClass}>
                      Your medical license will be used for admin verification.
                    </p>
                  </motion.div>

                  <motion.div
                    variants={fieldVariants}
                    className="grid grid-cols-2 gap-3 pt-2"
                  >
                    <motion.button
                      type="button"
                      onClick={() => changeStep(1)}
                      whileHover={
                        reduceMotion ? undefined : { y: -1, scale: 1.01 }
                      }
                      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                      className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/10"
                    >
                      <ArrowLeft size={16} />
                      Back
                    </motion.button>

                    <motion.button
                      type="submit"
                      disabled={loading}
                      whileHover={
                        reduceMotion ? undefined : { y: -2, scale: 1.01 }
                      }
                      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                      className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1746A2] text-[12px] font-semibold text-white shadow-lg shadow-blue-900/15 transition hover:bg-[#123B8C] hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading ? "Please wait..." : "Submit Application"}
                      <ArrowRight size={15} />
                    </motion.button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          {/* ERROR / INFORMATION MESSAGE */}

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
                className="mt-4 overflow-hidden rounded-xl border border-blue-100 bg-blue-50 px-3.5 py-3 text-[11px] leading-5 text-blue-700"
              >
                {formError}
              </motion.p>
            )}
          </AnimatePresence>

          {/* GOOGLE LOGIN */}

          <div className="mt-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px flex-1 bg-slate-200" />
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Or continue with
              </span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            <GoogleAuthButton />
          </div>

          {/* LOGIN */}

          <div className="mt-5 border-t border-slate-100 pt-5 text-center">
            <p className="text-[12px] text-slate-500">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-blue-600 transition hover:text-blue-800 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>

          {/* SECURITY FOOTER */}

          <div className="mt-4 flex items-center justify-center gap-2 text-center">
            <ShieldCheck
              size={13}
              className="shrink-0 text-teal-600"
            />
            <p className="text-[10px] text-slate-400">
              Your information is handled securely by CareSync.
            </p>
          </div>
        </motion.div>
      </motion.section>
    </main>
  );
}
