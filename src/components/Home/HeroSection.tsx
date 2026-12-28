
"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Brain,
  CalendarDays,
  CheckCircle2,
  Clock3,
  HeartPulse,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Video,
  Wallet,
  UserRoundCheck,
  Building2,
  ClipboardCheck,
} from "lucide-react";

const specialties = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
  "General Medicine",
];

const slides = [
  {
    eyebrow: "WELCOME TO CARESYNC",
    title: "Healthcare Made",
    highlight: "Simple & Personal.",
    description:
      "CareSync connects patients with verified medical specialists. Explore doctors, compare consultation options, check available appointments, and take the next step toward better healthcare—all from one platform.",
    background:
      "https://plus.unsplash.com/premium_vector-1682270091935-677cd4ff2f4e?q=80&w=1460&auto=format&fit=crop",
    image:
      "https://images.unsplash.com/vector-1777542387075-0f3f71ebf98e?q=80&w=1084&auto=format&fit=crop",
    imageBadge: "YOUR HEALTHCARE PARTNER",
    imageTitle: "Better Care Begins With the Right Connection.",
    imageSubtitle: "CARESYNC HEALTHCARE",
    panelTitle: "Healthcare in One Place",
    panelDescription:
      "Discover specialists and manage your care journey.",
    floatingTop: "Verified Specialists",
    floatingTopDescription: "Explore trusted medical professionals",
    floatingBottom: "Easy Appointments",
    floatingBottomDescription: "Online and in-person consultation",
    primaryAction: "Find Doctors",
    primaryRoute: "/doctors",
    secondaryAction: "Explore Departments",
    secondaryRoute: "/departments",
    theme: "navy",
    features: [
      { icon: ShieldCheck, label: "Verified Doctors" },
      { icon: CalendarDays, label: "Easy Booking" },
    ],
  },
  {
    eyebrow: "SPECIALIST DISCOVERY",
    title: "The Right Specialist",
    highlight: "For Your Health.",
    description:
      "Finding the right doctor should not be complicated. Browse medical specialists by department, condition, location, and consultation fee. Explore doctor profiles and choose a specialist based on your healthcare needs.",
    background:
      "https://images.unsplash.com/photo-1758691462743-f9fc9e430d39?q=80&w=1332&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    image:
      "https://plus.unsplash.com/premium_photo-1661764878654-3d0fc2eefcca?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    imageBadge: "SPECIALIST DISCOVERY",
    imageTitle: "Explore Doctors. Make Informed Choices.",
    imageSubtitle: "FIND YOUR SPECIALIST",
    panelTitle: "Explore Medical Specialists",
    panelDescription:
      "Search doctors by specialty, location, and fee.",
    floatingTop: "Doctor Discovery",
    floatingTopDescription: "Find relevant specialists",
    floatingBottom: "Multiple Departments",
    floatingBottomDescription: "Explore different medical fields",
    primaryAction: "Explore Doctors",
    primaryRoute: "/doctors",
    secondaryAction: "View Departments",
    secondaryRoute: "/departments",
    theme: "teal",
    features: [
      { icon: Stethoscope, label: "Specialist Search" },
      { icon: MapPin, label: "Location Filters" },
    ],
  },
  {
    eyebrow: "ONLINE & IN-PERSON CONSULTATION",
    title: "Healthcare That",
    highlight: "Fits Your Life.",
    description:
      "Access healthcare in a way that works for you. CareSync supports online consultations for remote access and in-person appointments for clinic visits, helping patients choose a suitable consultation mode.",
    background:
      "https://images.unsplash.com/photo-1758691462668-046fd85ceac9?q=80&w=1332&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    image:
      "https://plus.unsplash.com/premium_photo-1661670161789-f3d20b78fcab?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    imageBadge: "FLEXIBLE HEALTHCARE",
    imageTitle: "Connect With Care, Wherever You Are.",
    imageSubtitle: "ONLINE & IN-PERSON CARE",
    panelTitle: "Choose Your Consultation Mode",
    panelDescription:
      "Select online or in-person care based on your needs.",
    floatingTop: "Online Consultation",
    floatingTopDescription: "Connect remotely with doctors",
    floatingBottom: "Clinic Appointment",
    floatingBottomDescription: "Plan an in-person visit",
    primaryAction: "Find a Doctor",
    primaryRoute: "/doctors",
    secondaryAction: "How It Works",
    secondaryRoute: "/#how-it-works",
    theme: "blue",
    features: [
      { icon: Video, label: "Online Consultation" },
      { icon: Building2, label: "In-Person Visit" },
    ],
  },
  {
    eyebrow: "AI HEALTH ASSISTANT",
    title: "Understand Your",
    highlight: "Health Better.",
    description:
      "Not sure where to start? Describe your symptoms to the CareSync AI Health Assistant and receive initial health information and suggested medical departments to explore. It helps guide your next step—not replace a doctor.",
    background:
      "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=1800&q=85",
    image:
      "https://images.squarespace-cdn.com/content/v1/67852f0a63cc36083471c14c/9ad0873f-9b8e-4de2-89bd-76f159e90d60/Medical%2BWeight%2BLoss%2Bin%2BNew%2BRochelle%2C%2BNY",
    imageBadge: "AI-POWERED HEALTH SUPPORT",
    imageTitle: "A Smarter First Step Toward Care.",
    imageSubtitle: "CARESYNC AI ASSISTANT",
    panelTitle: "AI-Guided Initial Support",
    panelDescription:
      "Get initial information and explore relevant departments.",
    floatingTop: "Smart Health Guidance",
    floatingTopDescription: "Describe your symptoms",
    floatingBottom: "Department Suggestions",
    floatingBottomDescription: "Explore relevant specialists",
    primaryAction: "Talk to AI Assistant",
    primaryRoute: "/ai-assistant",
    secondaryAction: "Find Specialists",
    secondaryRoute: "/doctors",
    theme: "purple",
    features: [
      { icon: Brain, label: "AI Health Guidance" },
      { icon: Stethoscope, label: "Department Suggestions" },
    ],
  },
  {
    eyebrow: "APPOINTMENT & PAYMENT",
    title: "Your Next Visit",
    highlight: "Starts Right Here.",
    description:
      "CareSync makes appointment booking easier. Explore a doctor's available slots, choose a convenient date and time, select your consultation mode, and complete the payment process to confirm your appointment.",
    background:
      "https://images.unsplash.com/photo-1758691463331-2ac00e6f676f?q=80&w=1332&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    image:
      "https://lirp.cdn-website.com/147c595d/dms3rep/multi/opt/vecteezy_asian-doctors-are-telemedicine-for-patients-via-videocall_6449737-1920w.JPG",
    imageBadge: "SIMPLE BOOKING JOURNEY",
    imageTitle: "Plan Your Appointment With Confidence.",
    imageSubtitle: "BOOK YOUR CONSULTATION",
    panelTitle: "A Clear Booking Experience",
    panelDescription:
      "Choose a slot, select your visit type, and complete payment.",
    floatingTop: "Available Slots",
    floatingTopDescription: "Choose a suitable appointment time",
    floatingBottom: "Payment Process",
    floatingBottomDescription: "Complete your booking securely",
    primaryAction: "Book an Appointment",
    primaryRoute: "/doctors",
    secondaryAction: "Explore Doctors",
    secondaryRoute: "/doctors",
    theme: "gold",
    features: [
      { icon: CalendarDays, label: "Available Slots" },
      { icon: Wallet, label: "Online Payment" },
    ],
  },
];

const accentColors: Record<string, string> = {
  navy: "#A8DCD5",
  teal: "#8FE0D2",
  blue: "#A8D5FF",
  purple: "#D6C5FF",
  gold: "#F5D99B",
};

const slideVariants = {
  initial: {
    opacity: 0,
    x: 45,
    scale: 0.985,
    filter: "blur(5px)",
  },
  animate: {
    opacity: 1,
    x: 0,
    scale: 1,
    filter: "blur(0px)",
  },
  exit: {
    opacity: 0,
    x: -35,
    scale: 0.99,
    filter: "blur(4px)",
  },
};

const textContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.08,
    },
  },
};

const textItemVariants = {
  hidden: {
    opacity: 0,
    y: 22,
    filter: "blur(5px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    x: 45,
    y: 15,
    scale: 0.94,
  },
  visible: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.75,
      delay: 0.12,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const featureContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const featureVariants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut" as const,
    },
  },
};

export default function HeroSection() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [specialty, setSpecialty] = useState("");
  const [location, setLocation] = useState("");

  const currentSlide = slides[activeSlide];
  const accentColor = accentColors[currentSlide.theme];

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % slides.length);
  };

  const previousSlide = () => {
    setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    if (isPaused || shouldReduceMotion) return;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [isPaused, shouldReduceMotion]);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const params = new URLSearchParams();

    if (specialty.trim()) {
      params.set("search", specialty.trim());
    }

    if (location.trim()) {
      params.set("location", location.trim());
    }

    router.push(
      `/doctors${params.toString() ? `?${params.toString()}` : ""}`,
    );
  };

  const handleDepartment = (department: string) => {
    router.push(
      `/doctors?specialization=${encodeURIComponent(department)}`,
    );
  };

  const handleSlideChange = (index: number) => {
    setActiveSlide(index);
  };

  const motionTransition = shouldReduceMotion
    ? { duration: 0 }
    : undefined;

  return (
    <section
      aria-label="CareSync introduction"
      className="relative isolate overflow-hidden bg-[#102B3D] lg:h-[min(620px,calc(100svh-80px))] lg:min-h-[540px]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsPaused(false);
        }
      }}
    >
      {/* Animated Background */}
      <AnimatePresence mode="sync">
        <motion.div
          key={`background-${activeSlide}`}
          initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 1.2,
            ease: "easeInOut",
          }}
          className="absolute inset-0 -z-30 bg-cover bg-center"
          style={{
            backgroundImage: `url('${currentSlide.background}')`,
          }}
        />
      </AnimatePresence>

      {/* Background overlay */}
      <div className="absolute inset-0 -z-20 bg-gradient-to-r from-[#102B3D]/95 via-[#102B3D]/90 to-[#102B3D]/75" />
      <div className="absolute inset-0 -z-20 bg-[#102B3D]/20" />

      {/* Decorative elements */}
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : {
                x: [0, 20, 0],
                y: [0, -15, 0],
                scale: [1, 1.08, 1],
              }
        }
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[420px] w-[420px] rounded-full bg-[#378A88]/20 blur-[120px]"
      />

      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : {
                x: [0, -15, 0],
                y: [0, 15, 0],
              }
        }
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute -bottom-48 -left-32 -z-10 h-[420px] w-[420px] rounded-full bg-[#193F5B]/80 blur-[100px]"
      />

      {/* Main wrapper */}
      <div className="mx-auto flex min-h-[720px] max-w-[1440px] flex-col justify-center px-5 pb-7 pt-10 sm:min-h-[680px] sm:px-8 lg:h-full lg:min-h-0 lg:px-12 lg:py-7 xl:px-16">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeSlide}
            variants={slideVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : {
                    duration: 0.55,
                    ease: [0.22, 1, 0.36, 1],
                  }
            }
            className="grid flex-1 items-center gap-10 lg:min-h-0 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12"
          >
            {/* LEFT CONTENT */}
            <motion.div
              variants={textContainerVariants}
              initial="hidden"
              animate="visible"
              className="relative z-10 flex flex-col justify-center"
            >
              {/* Eyebrow */}
              <motion.div
                variants={textItemVariants}
                className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 backdrop-blur-md"
              >
                <motion.span
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : { scale: [1, 1.15, 1] }
                  }
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <HeartPulse size={14} style={{ color: accentColor }} />
                </motion.span>

                <span className="text-[9px] font-bold tracking-[1.6px] text-[#D3E9E6]">
                  {currentSlide.eyebrow}
                </span>

                <BadgeCheck size={14} style={{ color: accentColor }} />
              </motion.div>

              {/* Heading */}
              <motion.h1
                variants={textItemVariants}
                className="max-w-[620px] text-[36px] font-extrabold leading-[1.1] tracking-[-1.7px] text-white sm:text-[43px] lg:text-[44px] xl:text-[51px]"
              >
                {currentSlide.title}

                <motion.span
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, y: 15 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.7,
                    delay: 0.2,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="mt-1 block font-serif font-medium italic tracking-[-1px]"
                  style={{ color: accentColor }}
                >
                  {currentSlide.highlight}
                </motion.span>
              </motion.h1>

              {/* Description */}
              <motion.p
                variants={textItemVariants}
                className="mt-4 max-w-[540px] text-[12px] leading-[1.85] text-slate-300 sm:text-[13px] lg:max-w-[510px]"
              >
                {currentSlide.description}
              </motion.p>

              {/* Search Form - First Slide */}
              {activeSlide === 0 && (
                <motion.form
                  variants={textItemVariants}
                  onSubmit={handleSearch}
                  whileHover={
                    shouldReduceMotion ? undefined : { y: -2 }
                  }
                  className="mt-5 max-w-[610px] rounded-xl border border-white/20 bg-white p-1.5 shadow-[0_15px_45px_rgba(0,0,0,0.2)]"
                >
                  <div className="grid gap-1.5 sm:grid-cols-[1fr_1fr_auto] sm:items-center">
                    <div className="flex min-w-0 items-center gap-2.5 rounded-lg bg-[#F3F7F6] px-3 py-2.5">
                      <Stethoscope
                        size={17}
                        className="shrink-0 text-[#378A88]"
                      />

                      <div className="min-w-0 flex-1">
                        <label
                          htmlFor="hero-specialty"
                          className="mb-0.5 block text-[9px] font-bold text-[#193F5B]"
                        >
                          Specialist / Condition
                        </label>

                        <input
                          id="hero-specialty"
                          type="text"
                          list="hero-specialty-options"
                          value={specialty}
                          onChange={(e) => setSpecialty(e.target.value)}
                          placeholder="Search specialty..."
                          className="w-full bg-transparent text-[11px] text-[#193F5B] outline-none placeholder:text-slate-400"
                        />

                        <datalist id="hero-specialty-options">
                          {specialties.map((item) => (
                            <option key={item} value={item} />
                          ))}
                        </datalist>
                      </div>
                    </div>

                    <div className="flex min-w-0 items-center gap-2.5 rounded-lg bg-[#F3F7F6] px-3 py-2.5 sm:border-l sm:border-slate-200">
                      <MapPin
                        size={17}
                        className="shrink-0 text-[#378A88]"
                      />

                      <div className="min-w-0 flex-1">
                        <label
                          htmlFor="hero-location"
                          className="mb-0.5 block text-[9px] font-bold text-[#193F5B]"
                        >
                          Location
                        </label>

                        <input
                          id="hero-location"
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="Enter your city"
                          className="w-full bg-transparent text-[11px] text-[#193F5B] outline-none placeholder:text-slate-400"
                        />
                      </div>
                    </div>

                    <motion.button
                      type="submit"
                      whileHover={
                        shouldReduceMotion
                          ? undefined
                          : { scale: 1.035, y: -2 }
                      }
                      whileTap={
                        shouldReduceMotion ? undefined : { scale: 0.96 }
                      }
                      className="flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#378A88] px-4 text-[11px] font-bold text-white transition-colors hover:bg-[#286F6D]"
                    >
                      <Search size={15} />
                      Find Doctors
                    </motion.button>
                  </div>
                </motion.form>
              )}

              {/* Popular specialties */}
              {activeSlide === 0 && (
                <motion.div
                  variants={textItemVariants}
                  className="mt-4 max-w-[610px]"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-[9px] font-bold uppercase tracking-[1.4px] text-slate-400">
                      Explore Specialties
                    </p>

                    <motion.button
                      type="button"
                      whileHover={
                        shouldReduceMotion ? undefined : { x: 4 }
                      }
                      onClick={() => router.push("/doctors")}
                      className="text-[10px] font-semibold text-[#A8DCD5] transition hover:text-white"
                    >
                      All Doctors
                      <ArrowRight size={12} className="ml-1 inline" />
                    </motion.button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {specialties.map((item, index) => (
                      <motion.button
                        key={item}
                        type="button"
                        initial={
                          shouldReduceMotion
                            ? false
                            : { opacity: 0, scale: 0.85, y: 8 }
                        }
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{
                          duration: shouldReduceMotion ? 0 : 0.35,
                          delay: 0.25 + index * 0.055,
                        }}
                        whileHover={
                          shouldReduceMotion
                            ? undefined
                            : { y: -3, scale: 1.04 }
                        }
                        whileTap={
                          shouldReduceMotion ? undefined : { scale: 0.95 }
                        }
                        onClick={() => handleDepartment(item)}
                        className="rounded-full border border-white/15 bg-white/[0.07] px-2.5 py-1.5 text-[9px] font-medium text-slate-200 transition-colors hover:border-[#A8DCD5] hover:bg-[#378A88]/30 hover:text-white"
                      >
                        {item}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Feature points */}
              {activeSlide !== 0 && (
                <motion.div
                  variants={featureContainerVariants}
                  initial="hidden"
                  animate="visible"
                  className="mt-5 grid max-w-[500px] grid-cols-1 gap-2 sm:grid-cols-2"
                >
                  {currentSlide.features.map((feature) => {
                    const FeatureIcon = feature.icon;

                    return (
                      <motion.div
                        key={feature.label}
                        variants={featureVariants}
                        whileHover={
                          shouldReduceMotion
                            ? undefined
                            : { y: -4, x: 2 }
                        }
                        className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.07] px-3 py-2.5 backdrop-blur-md"
                      >
                        <div
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: `${accentColor}20`,
                            color: accentColor,
                          }}
                        >
                          <FeatureIcon size={16} />
                        </div>

                        <span className="text-[10px] font-semibold text-slate-100">
                          {feature.label}
                        </span>

                        <CheckCircle2
                          size={13}
                          className="ml-auto shrink-0"
                          style={{ color: accentColor }}
                        />
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}

              {/* Action buttons */}
              <motion.div
                variants={textItemVariants}
                className="mt-5 flex flex-wrap items-center gap-2.5"
              >
                <motion.button
                  type="button"
                  onClick={() => router.push(currentSlide.primaryRoute)}
                  whileHover={
                    shouldReduceMotion
                      ? undefined
                      : { y: -3, scale: 1.025 }
                  }
                  whileTap={
                    shouldReduceMotion ? undefined : { scale: 0.96 }
                  }
                  className="group inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#378A88] px-4 py-2.5 text-[10px] font-bold text-white shadow-lg shadow-black/10 transition-colors hover:bg-[#286F6D] sm:px-5 sm:text-[11px]"
                >
                  {currentSlide.primaryAction}

                  <motion.span
                    animate={
                      shouldReduceMotion ? undefined : { x: [0, 3, 0] }
                    }
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <ArrowRight size={14} />
                  </motion.span>
                </motion.button>

                <motion.button
                  type="button"
                  onClick={() => router.push(currentSlide.secondaryRoute)}
                  whileHover={
                    shouldReduceMotion
                      ? undefined
                      : { y: -3, scale: 1.025 }
                  }
                  whileTap={
                    shouldReduceMotion ? undefined : { scale: 0.96 }
                  }
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/[0.07] px-4 py-2.5 text-[10px] font-semibold text-white backdrop-blur-sm transition-colors hover:border-white/40 hover:bg-white/15 sm:px-5 sm:text-[11px]"
                >
                  {activeSlide === 3 && <Sparkles size={13} />}
                  {currentSlide.secondaryAction}
                </motion.button>
              </motion.div>

              {/* AI Disclaimer */}
              {activeSlide === 3 && (
                <motion.p
                  initial={
                    shouldReduceMotion ? false : { opacity: 0, y: 8 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="mt-3 max-w-[480px] text-[9px] leading-5 text-slate-400"
                >
                  AI guidance provides initial information only. It does not
                  replace professional medical advice, diagnosis, or treatment.
                </motion.p>
              )}
            </motion.div>

            {/* RIGHT VISUAL */}
            <motion.div
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              className="relative mx-auto w-full max-w-[390px] lg:ml-auto lg:mr-3"
            >
              {/* Decorative ring */}
              <motion.div
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { rotate: 360 }
                }
                transition={{
                  duration: 35,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="pointer-events-none absolute -right-5 -top-5 -z-10 h-24 w-24 rounded-full border-[12px]"
                style={{ borderColor: `${accentColor}25` }}
              />

              {/* Main visual card */}
              <motion.div
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : {
                        y: -5,
                        rotateX: 1,
                        rotateY: -1,
                      }
                }
                transition={{ duration: 0.35, ease: "easeOut" }}
                className={`relative overflow-hidden border p-2 shadow-[0_25px_70px_rgba(0,0,0,0.3)] backdrop-blur-xl ${
                  activeSlide === 2
                    ? "rounded-[28px] border-[#A8D5FF]/30 bg-[#D9ECFF]/10"
                    : activeSlide === 3
                      ? "rounded-[30px] border-[#D6C5FF]/30 bg-[#D6C5FF]/10"
                      : activeSlide === 4
                        ? "rounded-xl border-[#F5D99B]/30 bg-[#F5D99B]/10"
                        : activeSlide === 1
                          ? "rounded-[24px] border-[#8FE0D2]/30 bg-[#8FE0D2]/10"
                          : "rounded-[22px] border-white/20 bg-white/10"
                }`}
              >
                {/* Image */}
                <div
                  className={`group relative aspect-[1.28/1] overflow-hidden bg-[#193F5B] ${
                    activeSlide === 2
                      ? "rounded-[22px]"
                      : activeSlide === 3
                        ? "rounded-[24px]"
                        : activeSlide === 4
                          ? "rounded-lg"
                          : "rounded-[15px]"
                  }`}
                >
                  <motion.img
                    src={currentSlide.image}
                    alt={currentSlide.imageTitle}
                    initial={
                      shouldReduceMotion
                        ? false
                        : { scale: 1.12 }
                    }
                    animate={{ scale: 1 }}
                    transition={{
                      duration: shouldReduceMotion ? 0 : 1.2,
                      ease: "easeOut",
                    }}
                    className="absolute inset-0 h-full w-full object-cover object-center"
                  />

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    className={`absolute inset-0 ${
                      activeSlide === 3
                        ? "bg-gradient-to-t from-[#24183F]/95 via-[#24183F]/20 to-transparent"
                        : activeSlide === 4
                          ? "bg-gradient-to-t from-[#342817]/95 via-[#342817]/15 to-transparent"
                          : activeSlide === 1
                            ? "bg-gradient-to-t from-[#102B3D]/90 via-[#102B3D]/10 to-transparent"
                            : "bg-gradient-to-t from-[#102B3D]/90 via-transparent to-[#102B3D]/10"
                    }`}
                  />

                  {/* Image badge */}
                  <motion.div
                    initial={
                      shouldReduceMotion
                        ? false
                        : { opacity: 0, x: -12 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1.5 shadow-sm"
                  >
                    <motion.span
                      animate={
                        shouldReduceMotion
                          ? undefined
                          : { opacity: [1, 0.45, 1] }
                      }
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                      }}
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: accentColor }}
                    />

                    <span className="text-[8px] font-bold tracking-wide text-[#193F5B]">
                      {currentSlide.imageBadge}
                    </span>
                  </motion.div>

                  {/* Image text */}
                  <motion.div
                    initial={
                      shouldReduceMotion
                        ? false
                        : { opacity: 0, y: 20 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.6,
                      delay: 0.25,
                      ease: "easeOut",
                    }}
                    className="absolute bottom-4 left-4 right-4"
                  >
                    <div className="mb-1.5 flex items-center gap-1.5">
                      {activeSlide === 3 ? (
                        <Sparkles size={14} style={{ color: accentColor }} />
                      ) : activeSlide === 4 ? (
                        <CalendarDays
                          size={14}
                          style={{ color: accentColor }}
                        />
                      ) : (
                        <BadgeCheck
                          size={14}
                          style={{ color: accentColor }}
                        />
                      )}

                      <span
                        className="text-[8px] font-bold uppercase tracking-[1.3px]"
                        style={{ color: accentColor }}
                      >
                        {currentSlide.imageSubtitle}
                      </span>
                    </div>

                    <h2 className="max-w-[290px] font-serif text-[24px] font-semibold leading-[1.15] text-white sm:text-[27px]">
                      {currentSlide.imageTitle}
                    </h2>
                  </motion.div>
                </div>

                {/* Information panel */}
                <div className="px-3 pb-2 pt-3">
                  <motion.div
                    initial={
                      shouldReduceMotion
                        ? false
                        : { opacity: 0, y: 10 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.35 }}
                    className="flex items-center gap-2.5"
                  >
                    <motion.div
                      whileHover={
                        shouldReduceMotion
                          ? undefined
                          : { rotate: 8, scale: 1.08 }
                      }
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: `${accentColor}20`,
                        color: accentColor,
                      }}
                    >
                      {activeSlide === 0 ? (
                        <ShieldCheck size={18} />
                      ) : activeSlide === 1 ? (
                        <UserRoundCheck size={18} />
                      ) : activeSlide === 2 ? (
                        <Video size={18} />
                      ) : activeSlide === 3 ? (
                        <Brain size={18} />
                      ) : (
                        <ClipboardCheck size={18} />
                      )}
                    </motion.div>

                    <div className="min-w-0">
                      <h3 className="text-[11px] font-bold text-white">
                        {currentSlide.panelTitle}
                      </h3>

                      <p className="mt-0.5 text-[9px] leading-4 text-slate-300">
                        {currentSlide.panelDescription}
                      </p>
                    </div>

                    <motion.div
                      animate={
                        shouldReduceMotion ? undefined : { x: [0, 4, 0] }
                      }
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="ml-auto shrink-0"
                    >
                      <ArrowRight
                        size={15}
                        style={{ color: accentColor }}
                      />
                    </motion.div>
                  </motion.div>

                  <motion.div
                    variants={featureContainerVariants}
                    initial="hidden"
                    animate="visible"
                    className="mt-3 grid grid-cols-2 gap-2 border-t border-white/15 pt-3"
                  >
                    {currentSlide.features.map((feature) => {
                      const FeatureIcon = feature.icon;

                      return (
                        <motion.div
                          key={feature.label}
                          variants={featureVariants}
                          className="flex min-w-0 items-center gap-1.5"
                        >
                          <FeatureIcon
                            size={13}
                            className="shrink-0"
                            style={{ color: accentColor }}
                          />

                          <span className="text-[9px] font-medium text-slate-200">
                            {feature.label}
                          </span>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                </div>
              </motion.div>

              {/* Floating top card */}
              <motion.div
                animate={
                  shouldReduceMotion ? undefined : { y: [0, -7, 0] }
                }
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, x: -20 }
                }
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="absolute -left-3 top-[23%] z-10 flex items-center gap-2 rounded-lg border border-slate-100 bg-white p-2.5 shadow-xl sm:-left-7"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8F4F1] text-[#378A88]">
                  {activeSlide === 3 ? (
                    <Brain size={16} />
                  ) : activeSlide === 2 ? (
                    <Video size={16} />
                  ) : (
                    <BadgeCheck size={16} />
                  )}
                </div>

                <div>
                  <p className="text-[9px] font-bold text-[#193F5B]">
                    {currentSlide.floatingTop}
                  </p>

                  <p className="mt-0.5 text-[8px] text-slate-400">
                    {currentSlide.floatingTopDescription}
                  </p>
                </div>
              </motion.div>

              {/* Floating bottom card */}
              <motion.div
                animate={
                  shouldReduceMotion ? undefined : { y: [0, 7, 0] }
                }
                transition={{
                  duration: 4.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.5,
                }}
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, x: 20 }
                }
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="absolute -bottom-3 -right-2 z-10 flex items-center gap-2 rounded-lg border border-slate-100 bg-white p-2.5 shadow-xl sm:-right-5 sm:bottom-[22%]"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8F4F1] text-[#378A88]">
                  {activeSlide === 4 ? (
                    <Clock3 size={16} />
                  ) : activeSlide === 1 ? (
                    <Stethoscope size={16} />
                  ) : (
                    <HeartPulse size={16} />
                  )}
                </div>

                <div>
                  <p className="text-[9px] font-bold text-[#193F5B]">
                    {currentSlide.floatingBottom}
                  </p>

                  <p className="mt-0.5 text-[8px] text-slate-400">
                    {currentSlide.floatingBottomDescription}
                  </p>
                </div>
              </motion.div>

              {/* Bottom decoration */}
              <motion.div
                animate={
                  shouldReduceMotion
                    ? undefined
                    : {
                        scale: [1, 1.2, 1],
                        opacity: [0.5, 0.8, 0.5],
                      }
                }
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="pointer-events-none absolute -bottom-5 -left-5 -z-10 h-20 w-20 rounded-full blur-xl"
                style={{ backgroundColor: `${accentColor}25` }}
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* SLIDER CONTROLS */}
        <div className="relative z-20 mt-8 flex shrink-0 items-center justify-between border-t border-white/10 pt-4 lg:mt-5">
          {/* Slide counter */}
          <div className="flex items-center gap-2">
            <AnimatePresence mode="wait">
              <motion.span
                key={activeSlide}
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, y: 8 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={motionTransition ?? { duration: 0.2 }}
                className="text-[12px] font-bold text-white"
              >
                {String(activeSlide + 1).padStart(2, "0")}
              </motion.span>
            </AnimatePresence>

            <span className="text-[10px] text-slate-500">/</span>

            <span className="text-[10px] text-slate-400">
              {String(slides.length).padStart(2, "0")}
            </span>

            <span className="ml-2 hidden text-[9px] font-medium uppercase tracking-[1.5px] text-slate-400 sm:inline">
              Explore CareSync
            </span>
          </div>

          {/* Pagination */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {slides.map((slide, index) => (
              <motion.button
                key={slide.eyebrow}
                type="button"
                onClick={() => handleSlideChange(index)}
                aria-label={`Go to slide ${index + 1}: ${slide.eyebrow}`}
                aria-current={activeSlide === index ? "true" : undefined}
                whileHover={
                  shouldReduceMotion ? undefined : { scale: 1.2 }
                }
                whileTap={
                  shouldReduceMotion ? undefined : { scale: 0.85 }
                }
                className={`relative h-1.5 rounded-full transition-all duration-300 ${
                  activeSlide === index
                    ? "w-7 bg-[#A8DCD5] sm:w-8"
                    : "w-1.5 bg-white/35 hover:bg-white/70"
                }`}
              >
                {activeSlide === index && !shouldReduceMotion && (
                  <motion.span
                    layoutId="hero-active-indicator"
                    className="absolute inset-0 rounded-full bg-[#A8DCD5]"
                    transition={{
                      type: "spring",
                      stiffness: 350,
                      damping: 30,
                    }}
                  />
                )}
              </motion.button>
            ))}
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              onClick={previousSlide}
              aria-label="Previous slide"
              whileHover={
                shouldReduceMotion ? undefined : { scale: 1.08, x: -2 }
              }
              whileTap={
                shouldReduceMotion ? undefined : { scale: 0.9 }
              }
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-[#A8DCD5] hover:bg-white/10 sm:h-9 sm:w-9"
            >
              <ArrowLeft size={14} />
            </motion.button>

            <motion.button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              whileHover={
                shouldReduceMotion ? undefined : { scale: 1.08, x: 2 }
              }
              whileTap={
                shouldReduceMotion ? undefined : { scale: 0.9 }
              }
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#378A88] text-white transition-colors hover:bg-[#286F6D] sm:h-9 sm:w-9"
            >
              <ArrowRight size={14} />
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
}
