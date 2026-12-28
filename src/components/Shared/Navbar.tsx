
"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";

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

// --------------------------------------------------
// Brand & Navigation
// --------------------------------------------------

const BRAND = "#1746A2";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Specialists", href: "/doctors" },
  { name: "Departments", href: "/#departments" },
  { name: "How It Works", href: "/#how-it-works" },
  {
    name: "AI Assistant",
    href: "/ai-assistant",
    isAI: true,
  },
];

const roleStyles: Record<UserRole, string> = {
  Admin: "bg-violet-50 text-violet-700 ring-violet-600/10",
  Operator: "bg-blue-50 text-[#1746A2] ring-blue-600/10",
  User: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
};

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const normalizeRole = (role: unknown): UserRole => {
  if (typeof role !== "string") return "User";

  const value = role.trim().toLowerCase();

  if (value === "admin") return "Admin";
  if (value === "operator") return "Operator";

  return "User";
};

function getRoleLabel(role: UserRole) {
  return role === "User" ? "Patient" : role;
}

function getDashboardLink(role: UserRole) {
  if (role === "Admin") return "/dashboard/admin";
  if (role === "Operator") return "/dashboard/operator";

  return "/dashboard/patient";
}

function getAppointmentLink(role: UserRole): string | null {
  if (role === "Operator") {
    return "/dashboard/operator/queue";
  }

  if (role === "User") {
    return "/dashboard/patient/appointments";
  }

  return null;
}

function getInitials(name: string) {
  return (
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "CS"
  );
}

function isLinkActive(pathname: string, href: string) {
  if (href.includes("#")) return false;
  if (href === "/") return pathname === "/";

  return pathname === href || pathname.startsWith(`${href}/`);
}

// --------------------------------------------------
// Motion
// --------------------------------------------------

const smoothEase = [0.22, 1, 0.36, 1] as const;

const springTransition = {
  type: "spring" as const,
  stiffness: 350,
  damping: 28,
};

const dropdownVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.22,
      ease: smoothEase,
    },
  },
  exit: {
    opacity: 0,
    y: 6,
    scale: 0.98,
    transition: {
      duration: 0.15,
      ease: "easeIn",
    },
  },
};

const mobileMenuVariants: Variants = {
  hidden: {
    opacity: 0,
    height: 0,
  },
  visible: {
    opacity: 1,
    height: "auto",
    transition: {
      height: {
        duration: 0.3,
        ease: smoothEase,
      },
      opacity: {
        duration: 0.2,
      },
    },
  },
  exit: {
    opacity: 0,
    height: 0,
    transition: {
      height: {
        duration: 0.24,
        ease: smoothEase,
      },
      opacity: {
        duration: 0.14,
      },
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 7,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.22,
      ease: smoothEase,
    },
  },
};

const listVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.045,
    },
  },
};

// --------------------------------------------------
// Logo
// --------------------------------------------------

function CareSyncLogo() {
  const reduceMotion = useReducedMotion();

  return (
    <Link
      href="/"
      aria-label="CareSync Home"
      className="group flex shrink-0 items-center gap-2.5"
    >
      <motion.span
        whileHover={reduceMotion ? undefined : { rotate: -6, scale: 1.04 }}
        whileTap={reduceMotion ? undefined : { scale: 0.96 }}
        transition={springTransition}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#1746A2]/10 bg-[#1746A2]/[0.055] text-[#1746A2]"
      >
        <HeartPulse size={23} strokeWidth={2.1} />

        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#0D9488]" />
      </motion.span>

      <span className="flex flex-col">
        <span className="flex items-center gap-1 text-[19px] font-extrabold leading-none tracking-[-0.9px] text-[#193F5B]">
          CareSync
          <span className="mt-0.5 text-[#0D9488]">.</span>
        </span>

        <span className="mt-1.5 text-[8px] font-bold uppercase tracking-[1.65px] text-slate-400">
          Connected Healthcare
        </span>
      </span>
    </Link>
  );
}

// --------------------------------------------------
// Navigation Link
// --------------------------------------------------

type AnimatedNavLinkProps = {
  name: string;
  href: string;
  active: boolean;
  isAI?: boolean;
  mobile?: boolean;
  onClick?: () => void;
};

function AnimatedNavLink({
  name,
  href,
  active,
  isAI,
  mobile = false,
  onClick,
}: AnimatedNavLinkProps) {
  const reduceMotion = useReducedMotion();

  if (mobile) {
    return (
      <motion.div variants={itemVariants}>
        <Link
          href={href}
          onClick={onClick}
          aria-current={active ? "page" : undefined}
          className={`group flex items-center justify-between rounded-xl px-4 py-3 text-[13px] font-semibold transition-colors duration-200 ${
            active
              ? "bg-[#1746A2]/[0.07] text-[#1746A2]"
              : "text-slate-600 hover:bg-slate-50 hover:text-[#1746A2]"
          }`}
        >
          <span className="flex items-center gap-2">
            {name}

            {isAI && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1746A2]/10 px-2 py-0.5 text-[9px] font-bold text-[#1746A2]">
                <Sparkles size={10} />
                AI
              </span>
            )}
          </span>

          <ArrowRight
            size={14}
            className={`transition-transform duration-200 ${
              active
                ? "translate-x-0 text-[#1746A2]"
                : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
            }`}
          />
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div variants={itemVariants}>
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={`group relative flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-[12px] font-semibold transition-colors duration-200 2xl:px-3 2xl:text-[12.5px] ${
          active
            ? "text-[#1746A2]"
            : "text-slate-600 hover:text-[#1746A2]"
        }`}
      >
        {active && (
          <motion.span
            layoutId="caresync-nav-active"
            className="absolute inset-0 rounded-lg bg-[#1746A2]/[0.065]"
            transition={springTransition}
          />
        )}

        {!active && (
          <span className="absolute inset-0 rounded-lg bg-slate-100/80 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
        )}

        <span className="relative z-10 flex items-center gap-1.5">
          {name}

          {isAI && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#1746A2]/10 px-1.5 py-0.5 text-[8px] font-extrabold text-[#1746A2]">
              <Sparkles size={9} />
              AI
            </span>
          )}
        </span>
      </Link>
    </motion.div>
  );
}

// --------------------------------------------------
// Role Badge
// --------------------------------------------------

function RoleBadge({
  role,
  pending = false,
}: {
  role: UserRole;
  pending?: boolean;
}) {
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ring-1 ring-inset ${roleStyles[role]}`}
      >
        <ShieldCheck size={10} />
        {role}
      </span>

      {pending && (
        <span className="pl-1 text-[9px] font-semibold text-amber-600">
          Verification Pending
        </span>
      )}
    </span>
  );
}

// --------------------------------------------------
// Account Menu Item
// --------------------------------------------------

function AccountMenuItem({
  href,
  icon,
  children,
  onClick,
}: {
  href: string;
  icon: ReactNode;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <motion.div variants={itemVariants}>
      <Link
        href={href}
        role="menuitem"
        onClick={onClick}
        className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-200 hover:bg-[#1746A2]/[0.055] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2]"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition-colors duration-200 group-hover:bg-[#1746A2]/10 group-hover:text-[#1746A2]">
          {icon}
        </span>

        <span className="flex-1 text-[12px] font-semibold text-slate-700 group-hover:text-[#1746A2]">
          {children}
        </span>

        <ArrowRight
          size={14}
          className="text-slate-300 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
        />
      </Link>
    </motion.div>
  );
}

// --------------------------------------------------
// User Dropdown
// --------------------------------------------------

type UserDropdownProps = {
  user: NavbarUser;
  loggingOut: boolean;
  onLogoutClick: () => void;
  initials: string;
  profileMenuOpen: boolean;
  setProfileMenuOpen: (open: boolean) => void;
  profileRef: RefObject<HTMLDivElement | null>;
};

function UserDropdown({
  user,
  loggingOut,
  onLogoutClick,
  initials,
  profileMenuOpen,
  setProfileMenuOpen,
  profileRef,
}: UserDropdownProps) {
  const reduceMotion = useReducedMotion();
  const closeMenu = () => setProfileMenuOpen(false);
  const appointmentLink = getAppointmentLink(user.role);

  return (
    <div ref={profileRef} className="relative">
      <motion.button
        type="button"
        onClick={() => setProfileMenuOpen(!profileMenuOpen)}
        aria-expanded={profileMenuOpen}
        aria-haspopup="menu"
        aria-label="Open profile menu"
        whileHover={reduceMotion ? undefined : { y: -1 }}
        whileTap={reduceMotion ? undefined : { scale: 0.98 }}
        transition={springTransition}
        className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-2.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2] ${
          profileMenuOpen
            ? "border-[#1746A2]/30 bg-[#1746A2]/[0.035]"
            : "border-slate-200 bg-white hover:border-[#1746A2]/25"
        }`}
      >
        <Avatar className="h-8 w-8">
          <AvatarImage src={user.image} alt={user.name} />

          <AvatarFallback className="bg-[#1746A2]/10 text-[10px] font-bold text-[#1746A2]">
            {initials}
          </AvatarFallback>
        </Avatar>

        <span className="hidden min-w-0 text-left sm:block">
          <span className="block max-w-[100px] truncate text-[11px] font-bold text-slate-800">
            {user.name}
          </span>

          <span className="mt-0.5 block text-[9px] font-medium text-slate-500">
            {getRoleLabel(user.role)}
          </span>
        </span>

        <motion.span
          animate={{ rotate: profileMenuOpen ? 180 : 0 }}
          transition={springTransition}
          className="flex text-slate-400"
        >
          <ChevronDown size={14} />
        </motion.span>
      </motion.button>

      <AnimatePresence initial={false}>
        {profileMenuOpen && (
          <motion.div
            variants={dropdownVariants}
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            exit={reduceMotion ? undefined : "exit"}
            role="menu"
            aria-label="Account menu"
            className="absolute right-0 top-[calc(100%+12px)] z-[70] w-[290px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10"
          >
            <div className="h-[3px] bg-gradient-to-r from-[#1746A2] via-[#0D9488] to-[#1746A2]" />

            <div className="border-b border-slate-100 px-4 py-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-11 w-11">
                  <AvatarImage src={user.image} alt={user.name} />

                  <AvatarFallback className="bg-[#1746A2]/10 font-bold text-[#1746A2]">
                    {initials}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-slate-900">
                    {user.name}
                  </p>

                  <p className="mt-1 truncate text-[10px] text-slate-500">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="mt-3">
                <RoleBadge
                  role={user.role}
                  pending={
                    user.role === "User" &&
                    user.doctorStatus === "pending"
                  }
                />
              </div>
            </div>

            <motion.div
              variants={listVariants}
              initial="hidden"
              animate="visible"
              className="space-y-1 p-2"
            >
              <AccountMenuItem
                href={getDashboardLink(user.role)}
                icon={<LayoutDashboard size={17} />}
                onClick={closeMenu}
              >
                Dashboard
              </AccountMenuItem>

              {appointmentLink && (
                <AccountMenuItem
                  href={appointmentLink}
                  icon={<CalendarDays size={17} />}
                  onClick={closeMenu}
                >
                  {user.role === "Operator"
                    ? "Schedule Queue"
                    : "My Appointments"}
                </AccountMenuItem>
              )}

              <AccountMenuItem
                href="/profile"
                icon={<Settings size={17} />}
                onClick={closeMenu}
              >
                Profile Settings
              </AccountMenuItem>
            </motion.div>

            <div className="border-t border-slate-100 p-2">
              <motion.button
                type="button"
                role="menuitem"
                onClick={onLogoutClick}
                disabled={loggingOut}
                whileHover={reduceMotion ? undefined : { x: 2 }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-500">
                  <LogOut size={17} />
                </span>

                <span className="flex-1 text-[12px] font-semibold text-red-600">
                  {loggingOut ? "Logging out..." : "Logout"}
                </span>

                <ArrowRight size={14} className="text-red-300" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --------------------------------------------------
// Mobile Menu
// --------------------------------------------------

type MobileMenuProps = {
  user: NavbarUser | null;
  loggingOut: boolean;
  onLogoutClick: () => void;
  initials: string;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  pathname: string;
};

function MobileMenu({
  user,
  loggingOut,
  onLogoutClick,
  initials,
  mobileMenuOpen,
  setMobileMenuOpen,
  pathname,
}: MobileMenuProps) {
  const reduceMotion = useReducedMotion();
  const closeMenu = () => setMobileMenuOpen(false);

  const appointmentLink = user
    ? getAppointmentLink(user.role)
    : null;

  return (
    <AnimatePresence initial={false}>
      {mobileMenuOpen && (
        <motion.div
          variants={mobileMenuVariants}
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          exit={reduceMotion ? undefined : "exit"}
          className="absolute left-0 right-0 top-full z-50 overflow-hidden border-t border-slate-100 bg-white shadow-xl shadow-slate-900/[0.06] xl:hidden"
        >
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <motion.nav
              aria-label="Mobile navigation"
              variants={listVariants}
              initial="hidden"
              animate="visible"
              className="space-y-1"
            >
              {navLinks.map((link) => (
                <AnimatedNavLink
                  key={link.name}
                  name={link.name}
                  href={link.href}
                  active={isLinkActive(pathname, link.href)}
                  isAI={link.isAI}
                  mobile
                  onClick={closeMenu}
                />
              ))}
            </motion.nav>

            <div className="my-4 border-t border-slate-100" />

            {!user ? (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className="flex items-center justify-center rounded-xl border border-slate-200 px-4 py-3 text-[13px] font-semibold text-slate-700 transition-colors hover:border-[#1746A2]/30 hover:bg-[#1746A2]/[0.04]"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  onClick={closeMenu}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#1746A2] px-4 py-3 text-[13px] font-bold text-white transition-colors hover:bg-[#123982]"
                >
                  Get Started
                  <ArrowRight size={15} />
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user.image} alt={user.name} />

                    <AvatarFallback className="bg-[#1746A2]/10 font-bold text-[#1746A2]">
                      {initials}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-bold text-slate-900">
                      {user.name}
                    </p>

                    <p className="mt-0.5 truncate text-[10px] text-slate-500">
                      {user.email}
                    </p>
                  </div>

                  <RoleBadge
                    role={user.role}
                    pending={
                      user.role === "User" &&
                      user.doctorStatus === "pending"
                    }
                  />
                </div>

                <Link
                  href={getDashboardLink(user.role)}
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-[#1746A2]/[0.05] hover:text-[#1746A2]"
                >
                  <LayoutDashboard size={17} />
                  Dashboard
                </Link>

                {appointmentLink && (
                  <Link
                    href={appointmentLink}
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-[#1746A2]/[0.05] hover:text-[#1746A2]"
                  >
                    <CalendarDays size={17} />
                    {user.role === "Operator"
                      ? "Schedule Queue"
                      : "My Appointments"}
                  </Link>
                )}

                <Link
                  href="/profile"
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-[#1746A2]/[0.05] hover:text-[#1746A2]"
                >
                  <Settings size={17} />
                  Profile Settings
                </Link>

                <button
                  type="button"
                  onClick={onLogoutClick}
                  disabled={loggingOut}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                >
                  <LogOut size={17} />
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            )}

            <div className="mt-4 flex items-center justify-center gap-2 border-t border-slate-100 pt-3 text-[9px] font-medium tracking-wide text-slate-400">
              <Activity size={12} />
              Connected Healthcare with CareSync
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// --------------------------------------------------
// Main Navbar
// --------------------------------------------------

export default function Navbar({
  user: propUser = null,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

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

  const reduceMotion = useReducedMotion();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  const initials = user ? getInitials(user.name) : "CS";

  // Scroll state

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Close menus when route changes

  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  }, [pathname]);

  // Outside click

  useEffect(() => {
    const handleOutsideClick = (event: PointerEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, []);

  // Logout

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      const { error } = await signOut();

      if (error) {
        throw new Error(error.message || "Logout failed.");
      }

      setProfileMenuOpen(false);
      setMobileMenuOpen(false);

      toast.success("Logged out successfully.");

      router.replace("/");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Logout failed. Please try again.";

      toast.error(message);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <motion.header
      initial={reduceMotion ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        ease: smoothEase,
      }}
      className={`sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white transition-shadow duration-300 ${
        scrolled
          ? "shadow-md shadow-slate-900/[0.055]"
          : "shadow-none"
      }`}
    >
      {/* Main Navigation */}

      <div className="mx-auto flex h-[66px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:h-[68px] sm:px-6 lg:px-8">
        <CareSyncLogo />

        {/* Desktop Navigation */}

        <motion.nav
          aria-label="Main navigation"
          variants={listVariants}
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          className="hidden items-center gap-0.5 xl:flex"
        >
          {navLinks.map((link) => (
            <AnimatedNavLink
              key={link.name}
              name={link.name}
              href={link.href}
              active={isLinkActive(pathname, link.href)}
              isAI={link.isAI}
            />
          ))}
        </motion.nav>

        {/* Desktop Authentication */}

        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-slate-100" />
          ) : !user ? (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-[12px] font-semibold text-slate-600 transition-colors duration-200 hover:bg-slate-100 hover:text-[#1746A2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2]"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="group inline-flex items-center gap-2 rounded-full bg-[#1746A2] px-4 py-2.5 text-[12px] font-bold text-white shadow-sm shadow-[#1746A2]/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#123982] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2] focus-visible:ring-offset-2"
              >
                Get Started

                <ArrowRight
                  size={14}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </>
          ) : (
            <UserDropdown
              user={user}
              loggingOut={loggingOut}
              onLogoutClick={handleLogout}
              initials={initials}
              profileMenuOpen={profileMenuOpen}
              setProfileMenuOpen={setProfileMenuOpen}
              profileRef={profileRef}
            />
          )}
        </div>

        {/* Mobile Toggle */}

        <motion.button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          whileTap={reduceMotion ? undefined : { scale: 0.94 }}
          transition={springTransition}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-[#193F5B] transition-colors duration-200 hover:border-[#1746A2]/30 hover:bg-[#1746A2]/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2] xl:hidden"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={mobileMenuOpen ? "close" : "menu"}
              initial={reduceMotion ? false : { opacity: 0, rotate: -45 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, rotate: 45 }}
              transition={{ duration: 0.16 }}
              className="flex"
            >
              {mobileMenuOpen ? (
                <X size={20} />
              ) : (
                <Menu size={20} />
              )}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Mobile Navigation */}

      <div id="mobile-navigation">
        <MobileMenu
          user={user}
          loggingOut={loggingOut}
          onLogoutClick={handleLogout}
          initials={initials}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          pathname={pathname}
        />
      </div>
    </motion.header>
  );
}
