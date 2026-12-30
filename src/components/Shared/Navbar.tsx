
"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FocusEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  House,
  Info,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  Route,
  Settings,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  X,
  type LucideIcon,
} from "lucide-react";
import { notify } from "@/lib/toast";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSession, signOut } from "@/lib/auth-client";

// --------------------------------------------------
// Types
// --------------------------------------------------

type UserRole = "Admin" | "Operator" | "User";

type NavbarUser = {
  name: string;
  email: string;
  role: UserRole;
  image?: string;
  doctorStatus?: string | null;
};

type NavbarProps = {
  user?: NavbarUser | null;
  onLogout?: () => Promise<void> | void;
};

type NavItem = {
  name: string;
  href: string;
  icon: LucideIcon;
  isAI?: boolean;
};

type AccountLink = {
  label: string;
  hint: string;
  href: string;
  icon: LucideIcon;
};

// --------------------------------------------------
// Navigation
// --------------------------------------------------

const navLinks: NavItem[] = [
  { name: "Home", href: "/", icon: House },
  { name: "About", href: "/about", icon: Info },
  { name: "Specialists", href: "/doctors", icon: Stethoscope },
  { name: "Departments", href: "/#departments", icon: Building2 },
  { name: "How It Works", href: "/#how-it-works", icon: Route },
  { name: "AI Assistant", href: "/ai-assistant", icon: Sparkles, isAI: true },
];

const SECTION_IDS = ["departments", "how-it-works"];

const roleStyles: Record<UserRole, string> = {
  Admin:
    "bg-violet-100 text-violet-700 ring-1 ring-violet-200",
  Operator:
    "bg-sky-100 text-sky-700 ring-1 ring-sky-200",
  User:
    "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200",
};

const roleIcons: Record<UserRole, LucideIcon> = {
  Admin: ShieldCheck,
  Operator: Stethoscope,
  User: Check,
};

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function normalizeRole(role: unknown): UserRole {
  if (typeof role !== "string") return "User";

  const value = role.trim().toLowerCase();

  if (value === "admin") return "Admin";
  if (value === "operator") return "Operator";

  return "User";
}

function getRoleLabel(role: UserRole) {
  return role === "User" ? "Patient" : role;
}

function getAccountLinks(role: UserRole): AccountLink[] {
  const settings: AccountLink = {
    label: "Profile Settings",
    hint: "Account settings",
    href: "/profile",
    icon: Settings,
  };

  if (role === "Admin") {
    return [
      {
        label: "Dashboard",
        hint: "Manage platform",
        href: "/dashboard/admin",
        icon: LayoutDashboard,
      },
      settings,
    ];
  }

  if (role === "Operator") {
    return [
      {
        label: "Dashboard",
        hint: "Daily operations",
        href: "/dashboard/operator",
        icon: LayoutDashboard,
      },
      {
        label: "Schedule Queue",
        hint: "Patient queue",
        href: "/dashboard/operator/schedule",
        icon: CalendarDays,
      },
      settings,
    ];
  }

  return [
    {
      label: "Dashboard",
      hint: "Health overview",
      href: "/dashboard/patient",
      icon: LayoutDashboard,
    },
    {
      label: "My Appointments",
      hint: "Track your visits",
      href: "/dashboard/patient/appointments",
      icon: CalendarDays,
    },
    settings,
  ];
}

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "CS"
  );
}

function isLinkActive(pathname: string, section: string, href: string) {
  if (href.startsWith("/#")) {
    return pathname === "/" && section === href.slice(2);
  }

  if (href === "/") return pathname === "/" && section === "";

  return pathname === href || pathname.startsWith(`${href}/`);
}

// --------------------------------------------------
// Toast
// --------------------------------------------------

type ToastTone = "loading" | "success" | "error";

const toastTones = {
  loading: { icon: LoaderCircle, box: "bg-sky-50 text-sky-700" },
  success: { icon: Check, box: "bg-teal-50 text-teal-700" },
  error: { icon: CircleAlert, box: "bg-rose-50 text-rose-600" },
};

function showToast(
  id: string,
  tone: ToastTone,
  title: string,
  description: string,
) {
  const { icon: Icon, box } = toastTones[tone];

  notify.custom(
    () => (
      <div className="flex w-[min(356px,calc(100vw-32px))] items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl shadow-slate-900/10">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${box}`}
        >
          <Icon
            size={19}
            strokeWidth={2.4}
            className={tone === "loading" ? "animate-spin" : undefined}
          />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-bold text-ink">
            {title}
          </span>
          <span className="mt-0.5 block text-[12px] text-slate-500">
            {description}
          </span>
        </span>

        {tone !== "loading" && (
          <button
            type="button"
            onClick={() => notify.dismiss(id)}
            aria-label="Dismiss notification"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={14} />
          </button>
        )}
      </div>
    ),
    { id, duration: tone === "loading" ? Infinity : 4000 },
  );
}

// --------------------------------------------------
// Motion
// --------------------------------------------------

const smoothEase = [0.22, 1, 0.36, 1] as const;

const springTransition = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
};

const dropdownVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
    scale: 0.96,
    filter: "blur(5px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.28,
      ease: smoothEase,
      staggerChildren: 0.045,
    },
  },
  exit: {
    opacity: 0,
    y: 8,
    scale: 0.97,
    filter: "blur(3px)",
    transition: { duration: 0.16 },
  },
};

const dropdownItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.24,
      ease: smoothEase,
    },
  },
};

const mobileMenuVariants: Variants = {
  hidden: { opacity: 0, y: -10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, ease: smoothEase, staggerChildren: 0.035 },
  },
  exit: { opacity: 0, y: -8, transition: { duration: 0.16 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};

// --------------------------------------------------
// Logo
// --------------------------------------------------

function LogoMark() {
  const gradientId = useId();

  return (
    <svg
      viewBox="0 0 44 44"
      aria-hidden="true"
      className="h-10 w-10 sm:h-11 sm:w-11"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0B2A4A" />
          <stop offset="1" stopColor="#0F766E" />
        </linearGradient>
      </defs>

      <rect width="44" height="44" rx="13" fill={`url(#${gradientId})`} />

      <path
        d="M22 34.5C12.5 28.8 9 23.4 9 18.4C9 14.3 12.2 11 16.2 11C18.7 11 20.8 12.3 22 14.4C23.2 12.3 25.3 11 27.8 11C31.8 11 35 14.3 35 18.4C35 23.4 31.5 28.8 22 34.5Z"
        fill="#fff"
      />

      <path
        d="M12.5 21.5H17L20 16.5L24 27L27 21.5H31.5"
        fill="none"
        stroke="#0F766E"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <circle cx="35" cy="9" r="3.5" fill="#2DD4BF" />
    </svg>
  );
}

function CareSyncLogo() {
  return (
    <Link
      href="/"
      aria-label="CareSync Home"
      className="group flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
    >
      <span className="flex drop-shadow-[0_4px_8px_rgba(15,118,110,0.25)] transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105 motion-reduce:transform-none">
        <LogoMark />
      </span>

      <span className="flex flex-col">
        <span className="text-[20px] font-extrabold leading-none tracking-tight text-ink sm:text-[21px]">
          Care<span className="text-teal-700">Sync</span>
        </span>

        <span className="mt-1 text-[8px] font-bold uppercase tracking-[0.17em] text-slate-500">
          Connected Healthcare
        </span>
      </span>
    </Link>
  );
}

// --------------------------------------------------
// Desktop navigation
// --------------------------------------------------

function DesktopNavLink({
  item,
  active,
}: {
  item: NavItem;
  active: boolean;
}) {
  if (item.isAI) {
    return (
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        className="ml-1 block rounded-full bg-gradient-to-r from-teal-400 via-sky-500 to-indigo-500 p-[1.5px] transition-shadow hover:shadow-lg hover:shadow-sky-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
      >
        <span
          className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-[7px] text-[12.5px] font-bold transition-colors ${
            active ? "bg-transparent text-white" : "bg-white text-ink"
          }`}
        >
          <Sparkles size={13} className={active ? "" : "text-indigo-500"} />
          {item.name}
        </span>
      </Link>
    );
  }

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`relative whitespace-nowrap rounded-full px-3 py-2 text-[12.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 2xl:px-4 ${
        active
          ? "text-white"
          : "text-slate-600 hover:bg-white hover:text-ink"
      }`}
    >
      {active && (
        <motion.span
          layoutId="caresync-nav-active"
          className="absolute inset-0 rounded-full bg-ink shadow-md shadow-ink/25"
          transition={springTransition}
        />
      )}
      <span className="relative">{item.name}</span>
    </Link>
  );
}

// --------------------------------------------------
// User avatar
// --------------------------------------------------

function UserAvatar({
  user,
  className,
}: {
  user: NavbarUser;
  className: string;
}) {
  return (
    <Avatar className={className}>
      <AvatarImage src={user.image} alt="" />
      <AvatarFallback className="bg-gradient-to-br from-teal-100 to-sky-100 text-[11px] font-extrabold text-ink">
        {getInitials(user.name)}
      </AvatarFallback>
    </Avatar>
  );
}

// --------------------------------------------------
// Premium Account Card
// --------------------------------------------------

function AccountCard({ user }: { user: NavbarUser }) {
  const pending =
    user.role === "User" && user.doctorStatus === "pending";

  const RoleIcon = roleIcons[user.role];

  return (
    <div className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-br from-brand-soft via-white to-surface p-5">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-12 -top-14 h-36 w-36 rounded-full bg-teal-100/60 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-10 h-32 w-32 rounded-full bg-sky-100/70 blur-2xl" />

      <div className="relative flex items-center gap-3.5">
        <div className="relative shrink-0">
          <UserAvatar
            user={user}
            className="h-[54px] w-[54px] border-[3px] border-white shadow-lg shadow-teal-900/10"
          />

          <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-extrabold tracking-tight text-ink">
            {user.name}
          </p>

          <p className="mt-1 truncate text-[11px] font-medium text-slate-500">
            {user.email}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${roleStyles[user.role]}`}
            >
              <RoleIcon size={11} strokeWidth={2.5} />
              {getRoleLabel(user.role)}
            </span>

            {pending && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-[9px] font-bold text-amber-700 ring-1 ring-amber-200">
                <Clock3 size={10} />
                Pending
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// --------------------------------------------------
// Account Actions
// --------------------------------------------------

type AccountActionsProps = {
  user: NavbarUser;
  pathname: string;
  loggingOut: boolean;
  onLogout: () => void;
  onNavigate: () => void;
};

function AccountActions({
  user,
  pathname,
  loggingOut,
  onLogout,
  onNavigate,
}: AccountActionsProps) {
  const links = getAccountLinks(user.role);

  return (
    <div className="bg-white p-2.5">
      <div className="px-2 pb-2 pt-1">
        <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
          Account Menu
        </p>
      </div>

      <ul className="space-y-1">
        {links.map(({ label, href, icon: Icon }) => {
          const current =
            pathname === href || pathname.startsWith(`${href}/`);

          return (
            <motion.li
              key={href}
              variants={dropdownItemVariants}
            >
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={current ? "page" : undefined}
                className={`group flex items-center gap-3 rounded-xl px-3 py-3 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  current
                    ? "bg-brand-soft text-teal-800"
                    : "text-slate-600 hover:bg-slate-50 hover:text-ink"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-200 ${
                    current
                      ? "bg-teal-700 text-white shadow-sm shadow-teal-700/20"
                      : "bg-slate-100 text-slate-500 group-hover:bg-teal-50 group-hover:text-teal-700"
                  }`}
                >
                  <Icon size={17} strokeWidth={2} />
                </span>

                {/* Only menu name, no subtitle */}
                <span className="min-w-0 flex-1 text-[12.5px] font-bold">
                  {label}
                </span>

                {current ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
                ) : (
                  <ArrowRight
                    size={14}
                    className="text-slate-300 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-teal-600 group-hover:opacity-100"
                  />
                )}
              </Link>
            </motion.li>
          );
        })}
      </ul>

      <div className="my-2 border-t border-slate-100" />

      <button
        type="button"
        onClick={onLogout}
        disabled={loggingOut}
        className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-rose-600 transition-all duration-200 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500 transition-colors group-hover:bg-rose-100">
          {loggingOut ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <LogOut size={17} />
          )}
        </span>

        <span className="flex-1 text-left text-[12.5px] font-bold">
          {loggingOut ? "Logging out..." : "Logout"}
        </span>

        {!loggingOut && (
          <ArrowRight
            size={14}
            className="text-rose-300 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
          />
        )}
      </button>
    </div>
  );
}

// --------------------------------------------------
// Desktop User Dropdown
// --------------------------------------------------

type UserDropdownProps = Omit<AccountActionsProps, "onNavigate"> & {
  open: boolean;
  setOpen: (open: boolean) => void;
};

function UserDropdown({
  open,
  setOpen,
  ...actions
}: UserDropdownProps) {
  const { user } = actions;

  const reduceMotion = useReducedMotion();

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const panelId = useId();

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      setOpen(false);
      triggerRef.current?.focus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, setOpen]);

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;

    if (next && !event.currentTarget.contains(next)) {
      setOpen(false);
    }
  };

  return (
    <div
      ref={wrapperRef}
      onBlur={handleBlur}
      className="relative"
    >
      <motion.button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Account"
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        className={`group flex items-center gap-2 rounded-full border bg-white py-1 pl-1 pr-3 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 ${
          open
            ? "border-teal-500/50 shadow-md shadow-teal-900/10"
            : "border-slate-200 hover:border-teal-500/40 hover:shadow-md hover:shadow-slate-900/5"
        }`}
      >
        <UserAvatar user={user} className="h-9 w-9" />

        <span className="min-w-0 text-left">
          <span className="block max-w-[100px] truncate text-[12px] font-bold text-ink">
            {user.name}
          </span>

          <span className="block text-[10px] font-semibold text-teal-700">
            {getRoleLabel(user.role)}
          </span>
        </span>

        <ChevronDown
          size={14}
          className={`text-slate-400 transition-transform duration-300 ${
            open ? "rotate-180 text-teal-700" : "group-hover:text-teal-700"
          }`}
        />
      </motion.button>

      <div id={panelId}>
        <AnimatePresence>
          {open && (
            <motion.div
              variants={dropdownVariants}
              initial={reduceMotion ? false : "hidden"}
              animate="visible"
              exit={reduceMotion ? undefined : "exit"}
              className="absolute right-0 top-[calc(100%+12px)] z-[70] w-[310px] origin-top-right overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-2xl shadow-ink/10 ring-1 ring-black/[0.02]"
            >
              <AccountCard user={user} />

              <AccountActions
                {...actions}
                onNavigate={() => setOpen(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// --------------------------------------------------
// Main Navbar
// --------------------------------------------------

export default function Navbar({
  user: propUser = null,
  onLogout,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const { data: session, isPending } = useSession();
  const sessionUser = session?.user;

  const user: NavbarUser | null = sessionUser
    ? {
        name: sessionUser.name || "Patient",
        email: sessionUser.email,
        role: normalizeRole(sessionUser.role),
        image: sessionUser.image || undefined,
        doctorStatus: sessionUser.doctorStatus ?? null,
      }
    : isPending
      ? propUser
      : null;

  const loadingUser = isPending && !user;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [section, setSection] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  const toggleRef = useRef<HTMLButtonElement>(null);

  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
    setProfileOpen(false);
  }

  // Scroll handling
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);

      const current = SECTION_IDS.find((id) => {
        const rect = document.getElementById(id)?.getBoundingClientRect();

        return rect && rect.top <= 140 && rect.bottom > 140;
      });

      setSection(current ?? "");
    };

    const frame = requestAnimationFrame(handleScroll);

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [pathname]);

  // Mobile menu handling
  useEffect(() => {
    if (!mobileOpen) return;

    const desktop = window.matchMedia("(min-width: 1280px)");
    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      setMobileOpen(false);
      toggleRef.current?.focus();
    };

    const handleResize = () => {
      if (desktop.matches) setMobileOpen(false);
    };

    document.body.style.overflow = "hidden";

    document.addEventListener("keydown", handleKeyDown);
    desktop.addEventListener("change", handleResize);

    return () => {
      document.body.style.overflow = previousOverflow;

      document.removeEventListener("keydown", handleKeyDown);
      desktop.removeEventListener("change", handleResize);
    };
  }, [mobileOpen]);

  // Logout
  const handleLogout = async () => {
    if (loggingOut) return;

    const toastId = "caresync-logout";

    try {
      setLoggingOut(true);

      showToast(
        toastId,
        "loading",
        "Signing you out",
        "Please wait a moment.",
      );

      const { error } = await signOut();

      if (error) {
        throw new Error(error.message || "Logout failed.");
      }

      await onLogout?.();

      setProfileOpen(false);
      setMobileOpen(false);

      showToast(
        toastId,
        "success",
        "Logged out successfully",
        "Take care. See you again soon.",
      );

      router.replace("/");
      router.refresh();
    } catch (error) {
      showToast(
        toastId,
        "error",
        "Could not log out",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setLoggingOut(false);
    }
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
        scrolled
          ? "border-slate-200 shadow-lg shadow-slate-900/[0.06]"
          : "border-slate-100"
      }`}
    >
      <div className="absolute inset-0 -z-10 bg-white/90 backdrop-blur-xl" />

  

      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6 lg:px-8">
        <CareSyncLogo />

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden xl:block">
          <ul className="flex items-center gap-0.5 rounded-full border border-slate-200/70 bg-slate-50 p-1">
            {navLinks.map((item) => (
              <li key={item.href}>
                <DesktopNavLink
                  item={item}
                  active={isLinkActive(pathname, section, item.href)}
                />
              </li>
            ))}
          </ul>
        </nav>

        {/* Desktop Authentication */}
        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          {loadingUser ? (
            <div className="h-11 w-36 animate-pulse rounded-full bg-slate-100" />
          ) : user ? (
            <UserDropdown
              user={user}
              pathname={pathname}
              loggingOut={loggingOut}
              onLogout={handleLogout}
              open={profileOpen}
              setOpen={setProfileOpen}
            />
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2.5 text-[12.5px] font-bold text-ink transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-ink to-teal-700 py-1.5 pl-4 pr-1.5 text-[12.5px] font-bold text-white shadow-md shadow-teal-900/20 transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 motion-reduce:transform-none"
              >
                Get Started
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 transition-transform group-hover:translate-x-0.5">
                  <ArrowRight size={14} />
                </span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          ref={toggleRef}
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          className={`flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border px-3 text-[12px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 xl:hidden ${
            mobileOpen
              ? "border-ink bg-ink text-white"
              : "border-slate-200 bg-white text-ink hover:border-teal-600/40"
          }`}
        >
          {mobileOpen ? <X size={19} /> : <Menu size={19} />}

          <span className="hidden sm:inline">
            {mobileOpen ? "Close" : "Menu"}
          </span>
        </button>
      </div>

      {/* Mobile Navigation */}
      <div id="mobile-navigation" className="xl:hidden">
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={closeMobile}
                className="absolute inset-x-0 top-full h-dvh bg-ink/40"
              />

              <motion.div
                variants={mobileMenuVariants}
                initial={reduceMotion ? false : "hidden"}
                animate="visible"
                exit={reduceMotion ? undefined : "exit"}
                className="absolute inset-x-0 top-full max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain rounded-b-3xl bg-white shadow-2xl"
              >
                <div className="mx-auto max-w-2xl p-4">
                  <nav aria-label="Mobile navigation">
                    <ul className="grid grid-cols-2 gap-2">
                      {navLinks.map((item) => {
                        const active = isLinkActive(
                          pathname,
                          section,
                          item.href,
                        );

                        const Icon = item.icon;

                        return (
                          <motion.li
                            key={item.href}
                            variants={itemVariants}
                          >
                            <Link
                              href={item.href}
                              onClick={closeMobile}
                              aria-current={active ? "page" : undefined}
                              className={`flex h-full items-center gap-2.5 rounded-2xl border p-3 text-[12.5px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                                active
                                  ? "border-ink bg-ink text-white"
                                  : item.isAI
                                    ? "border-indigo-200 bg-gradient-to-r from-teal-50 to-indigo-50 text-ink"
                                    : "border-slate-100 bg-slate-50 text-slate-700 hover:border-teal-600/30"
                              }`}
                            >
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                                  active
                                    ? "bg-white/15 text-white"
                                    : "bg-white text-teal-700 shadow-sm"
                                }`}
                              >
                                <Icon size={16} />
                              </span>

                              {item.name}
                            </Link>
                          </motion.li>
                        );
                      })}
                    </ul>
                  </nav>

                  <div className="mt-4">
                    {loadingUser ? (
                      <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
                    ) : user ? (
                      <div className="overflow-hidden rounded-3xl border border-slate-200">
                        <AccountCard user={user} />

                        <AccountActions
                          user={user}
                          pathname={pathname}
                          loggingOut={loggingOut}
                          onLogout={handleLogout}
                          onNavigate={closeMobile}
                        />
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href="/login"
                          onClick={closeMobile}
                          className="flex items-center justify-center rounded-full border border-slate-200 py-3 text-[13px] font-bold text-ink"
                        >
                          Login
                        </Link>

                        <Link
                          href="/register"
                          onClick={closeMobile}
                          className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-ink to-teal-700 py-3 text-[13px] font-bold text-white"
                        >
                          Get Started
                          <ArrowRight size={15} />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
