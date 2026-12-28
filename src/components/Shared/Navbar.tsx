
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
  { name: "Find Specialists", href: "/doctors" },
  { name: "Clinics & Departments", href: "/departments" },
  { name: "How It Works", href: "/#how-it-works" },
  { name: "AI Health Assistant", href: "/ai-assistant", isAI: true },
];

const roleStyles: Record<UserRole, string> = {
  Admin: "bg-violet-50 text-violet-700 ring-violet-600/10",
  Operator: "bg-blue-50 text-[#1746A2] ring-blue-600/10",
  User: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
};

const normalizeRole = (role: unknown): UserRole => {
  if (typeof role !== "string") return "User";

  const value = role.trim().toLowerCase();

  if (value === "admin") return "Admin";
  if (value === "operator") return "Operator";

  return "User";
};

// --------------------------------------------------
// Motion Configuration
// --------------------------------------------------

const smoothEase = [0.22, 1, 0.36, 1] as const;

const springTransition = {
  type: "spring" as const,
  stiffness: 360,
  damping: 30,
  mass: 0.7,
};

const headerVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: smoothEase,
    },
  },
};

const navContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.12,
    },
  },
};

const navItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: smoothEase,
    },
  },
};

const dropdownVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
    scale: 0.97,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.24,
      ease: smoothEase,
    },
  },
  exit: {
    opacity: 0,
    y: 7,
    scale: 0.98,
    transition: {
      duration: 0.16,
      ease: "easeIn",
    },
  },
};

const dropdownListVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.06,
    },
  },
};

const dropdownItemVariants: Variants = {
  hidden: {
    opacity: 0,
    x: -7,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.22,
      ease: smoothEase,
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
        duration: 0.32,
        ease: smoothEase,
      },
      opacity: {
        duration: 0.24,
        ease: "easeOut",
      },
    },
  },
  exit: {
    opacity: 0,
    height: 0,
    transition: {
      height: {
        duration: 0.26,
        ease: smoothEase,
      },
      opacity: {
        duration: 0.16,
        ease: "easeIn",
      },
    },
  },
};

const mobileListVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.07,
    },
  },
};

const mobileItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.25,
      ease: smoothEase,
    },
  },
};

// --------------------------------------------------
// Helpers
// --------------------------------------------------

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
  if (href === "/#how-it-works") return false;
  if (href === "/") return pathname === "/";

  return pathname === href || pathname.startsWith(`${href}/`);
}

// --------------------------------------------------
// CareSync Logo
// --------------------------------------------------

function CareSyncLogo() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={false}
      whileHover={shouldReduceMotion ? undefined : { y: -1 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="relative flex shrink-0 items-center"
    >
      <Link
        href="/"
        aria-label="CareSync Home"
        className="group relative flex items-center gap-2"
      >
        <motion.svg
          viewBox="0 0 112 92"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-8 w-10 shrink-0"
          whileHover={
            shouldReduceMotion
              ? undefined
              : { rotate: -5, scale: 1.05 }
          }
          transition={springTransition}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="care-heart" x1="42" y1="42" x2="70" y2="65">
              <stop stopColor="#1746A2" />
              <stop offset="1" stopColor="#0D9488" />
            </linearGradient>
          </defs>

          <path
            d="M27 73H85C99 73 107 63 107 50C107 37 98 28 85 27C82 12 70 4 56 4C41 4 29 14 27 29C13 30 5 40 5 52C5 64 14 73 27 73Z"
            stroke={BRAND}
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <circle cx="36" cy="39" r="5.5" stroke={BRAND} strokeWidth="3" />

          <path
            d="M24 62V57C24 50 29 46 36 46C40 46 43 48 45 51"
            stroke={BRAND}
            strokeWidth="3"
            strokeLinecap="round"
          />

          <circle cx="76" cy="39" r="5.5" stroke={BRAND} strokeWidth="3" />

          <path
            d="M88 62V57C88 50 83 46 76 46C72 46 69 48 67 51"
            stroke={BRAND}
            strokeWidth="3"
            strokeLinecap="round"
          />

          <motion.path
            d="M56 65L43 53C35 45 46 36 56 47C66 36 77 45 69 53L56 65Z"
            fill="url(#care-heart)"
            stroke={BRAND}
            strokeWidth="2.5"
            strokeLinejoin="round"
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
            }}
            whileHover={
              shouldReduceMotion
                ? undefined
                : { scale: 1.12 }
            }
            transition={springTransition}
          />

          <path
            d="M41 19C49 12 63 12 71 19"
            stroke={BRAND}
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          <path
            d="M66 13L72 19L65 23"
            stroke={BRAND}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>

        <span className="flex flex-col">
          <span className="flex items-center gap-1 text-[19px] font-extrabold leading-none tracking-[-1px]">
            <span className="bg-gradient-to-r from-[#1746A2] to-[#0D9488] bg-clip-text text-transparent transition-all duration-300 group-hover:from-[#0D9488] group-hover:to-[#1746A2]">
              CareSync
            </span>

            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

            <span
              aria-label="Verified healthcare platform"
              className="ml-0.5 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-blue-50 text-[#1746A2] opacity-0 transition-all duration-200 group-hover:opacity-100"
            >
              <ShieldCheck size={10} />
            </span>
          </span>

          <span className="mt-1 text-[7px] font-semibold uppercase tracking-[1.5px] text-slate-500">
            Connected Healthcare
          </span>
        </span>
      </Link>
    </motion.div>
  );
}

// --------------------------------------------------
// Role Badge
// --------------------------------------------------

type RoleBadgeProps = {
  role: UserRole;
  pending?: boolean;
};

function RoleBadge({ role, pending = false }: RoleBadgeProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <motion.span
        key={role}
        initial={
          shouldReduceMotion
            ? false
            : { opacity: 0, y: 4 }
        }
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ring-1 ring-inset ${roleStyles[role]}`}
      >
        <ShieldCheck size={10} />
        {role}
      </motion.span>

      {pending && (
        <span className="pl-1 text-[8px] font-semibold text-amber-600">
          Verification Pending
        </span>
      )}
    </span>
  );
}

// --------------------------------------------------
// Animated Navigation Link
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
  const shouldReduceMotion = useReducedMotion();

  if (mobile) {
    return (
      <motion.div variants={mobileItemVariants}>
        <Link
          href={href}
          onClick={onClick}
          aria-current={active ? "page" : undefined}
          className={`group relative flex items-center justify-between overflow-hidden rounded-xl border-l-[3px] px-4 py-3 text-sm font-semibold transition-all duration-200 ${
            active
              ? "border-[#1746A2] bg-[#1746A2]/[0.06] text-[#1746A2]"
              : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-[#1746A2]"
          }`}
        >
          <span className="flex items-center gap-2">
            {name}

            {isAI && (
              <span className="flex items-center gap-0.5 rounded-full bg-[#1746A2]/10 px-1.5 py-0.5 text-[8px] font-extrabold text-[#1746A2]">
                <Sparkles size={9} />
                AI
              </span>
            )}
          </span>

          {active && (
            <motion.span
              layoutId="caresync-mobile-active-link"
              className="h-1.5 w-1.5 rounded-full bg-[#1746A2]"
              transition={springTransition}
            />
          )}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div variants={navItemVariants}>
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={`group relative flex items-center gap-1 rounded-full px-1.5 py-1.5 text-[10px] font-semibold whitespace-nowrap transition-colors duration-200 2xl:px-2 2xl:text-[11px] ${
          active
            ? "text-[#1746A2]"
            : "text-slate-600 hover:text-[#1746A2]"
        }`}
      >
        {active ? (
          <motion.span
            layoutId="caresync-active-link"
            className="absolute inset-0 rounded-full bg-gradient-to-r from-[#1746A2]/[0.10] to-[#0D9488]/[0.08]"
            transition={springTransition}
          />
        ) : (
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[#1746A2]/[0.06]"
            initial={false}
            animate={{ opacity: 0 }}
            whileHover={
              shouldReduceMotion
                ? undefined
                : { opacity: 1 }
            }
            transition={{ duration: 0.2 }}
          />
        )}

        <span className="relative z-10 flex items-center gap-1">
          {name}

          {isAI && (
            <span className="flex items-center gap-0.5 rounded-full bg-[#1746A2]/10 px-1 py-0.5 text-[7px] font-extrabold text-[#1746A2]">
              <Sparkles size={8} />
              AI
            </span>
          )}
        </span>

        {active && (
          <motion.span
            layoutId="caresync-active-underline"
            className="absolute -bottom-1 left-1/2 z-10 h-[2px] w-5 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#1746A2] to-[#0D9488]"
            transition={springTransition}
          />
        )}
      </Link>
    </motion.div>
  );
}

// --------------------------------------------------
// Account Menu Item
// --------------------------------------------------

type AccountMenuItemProps = {
  href: string;
  icon: ReactNode;
  children: ReactNode;
  onClick: () => void;
};

function AccountMenuItem({
  href,
  icon,
  children,
  onClick,
}: AccountMenuItemProps) {
  return (
    <motion.div variants={dropdownItemVariants}>
      <Link
        href={href}
        role="menuitem"
        onClick={onClick}
        className="group flex items-center gap-2.5 rounded-lg px-2.5 py-2 transition-all duration-200 hover:bg-[#1746A2]/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2]"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-all duration-200 group-hover:bg-[#1746A2]/10 group-hover:text-[#1746A2]">
          {icon}
        </span>

        <span className="min-w-0 flex-1 text-[12px] font-bold text-slate-700 transition-colors group-hover:text-[#1746A2]">
          {children}
        </span>

        <motion.span
          initial={false}
          className="flex shrink-0 text-slate-300 opacity-0 transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100"
        >
          <ArrowRight size={13} />
        </motion.span>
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
  const shouldReduceMotion = useReducedMotion();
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
        whileHover={
          shouldReduceMotion
            ? undefined
            : { y: -1 }
        }
        whileTap={
          shouldReduceMotion
            ? undefined
            : { scale: 0.98 }
        }
        transition={springTransition}
        className={`group flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2] ${
          profileMenuOpen
            ? "border-[#1746A2]/30 bg-white shadow-md shadow-[#1746A2]/[0.08]"
            : "border-slate-200 bg-white/80 hover:border-[#1746A2]/30 hover:bg-white hover:shadow-md"
        }`}
      >
        <span className="relative">
          <Avatar className="h-8 w-8 ring-2 ring-white">
            <AvatarImage src={user.image} alt={user.name} />
            <AvatarFallback className="bg-gradient-to-br from-[#1746A2]/15 to-[#0D9488]/15 text-[10px] font-extrabold text-[#1746A2]">
              {initials}
            </AvatarFallback>
          </Avatar>

          <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full border-2 border-white bg-emerald-500" />
        </span>

        <span className="min-w-0 text-left">
          <span className="block max-w-[110px] truncate text-[11px] font-bold text-slate-800">
            {user.name}
          </span>

          <span className="mt-0.5 block text-[9px] font-semibold text-slate-500">
            {getRoleLabel(user.role)}
          </span>
        </span>

        <motion.span
          animate={{
            rotate: profileMenuOpen ? 180 : 0,
          }}
          transition={springTransition}
          className="ml-0.5 flex text-slate-400 transition-colors group-hover:text-[#1746A2]"
        >
          <ChevronDown size={12} />
        </motion.span>
      </motion.button>

      <AnimatePresence initial={false}>
        {profileMenuOpen && (
          <motion.div
            variants={dropdownVariants}
            initial={shouldReduceMotion ? false : "hidden"}
            animate="visible"
            exit={shouldReduceMotion ? undefined : "exit"}
            role="menu"
            aria-label="Account menu"
            className="absolute right-0 top-[calc(100%+10px)] z-[60] w-[280px] origin-top-right overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-slate-900/[0.12]"
          >
            <div className="h-[3px] w-full bg-gradient-to-r from-[#1746A2] via-[#0D9488] to-[#1746A2]" />

            <div className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-br from-[#1746A2]/[0.045] via-white to-[#0D9488]/[0.05] px-3.5 py-3">
              <div className="pointer-events-none absolute -right-8 -top-10 h-24 w-24 rounded-full bg-[#1746A2]/[0.06] blur-2xl" />

              <div className="relative flex items-center gap-2.5">
                <Avatar className="h-10 w-10 shrink-0 ring-2 ring-white shadow-sm">
                  <AvatarImage src={user.image} alt={user.name} />
                  <AvatarFallback className="bg-gradient-to-br from-[#1746A2]/15 to-[#0D9488]/15 text-xs font-extrabold text-[#1746A2]">
                    {initials}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-extrabold text-slate-900">
                    {user.name}
                  </p>

                  <p className="mt-0.5 truncate text-[10px] text-slate-500">
                    {user.email}
                  </p>

                  <div className="mt-1.5">
                    <RoleBadge
                      role={user.role}
                      pending={
                        user.role === "User" &&
                        user.doctorStatus === "pending"
                      }
                    />
                  </div>
                </div>

                <span
                  className="flex h-2 w-2 shrink-0 rounded-full bg-emerald-500"
                  title="Active account"
                />
              </div>
            </div>

            <motion.div
              variants={dropdownListVariants}
              initial="hidden"
              animate="visible"
              className="space-y-0.5 p-2"
            >
              <AccountMenuItem
                href={getDashboardLink(user.role)}
                icon={<LayoutDashboard size={16} />}
                onClick={closeMenu}
              >
                Dashboard
              </AccountMenuItem>

              {appointmentLink && (
                <AccountMenuItem
                  href={appointmentLink}
                  icon={<CalendarDays size={16} />}
                  onClick={closeMenu}
                >
                  {user.role === "Operator"
                    ? "Schedule Queue"
                    : "My Appointments"}
                </AccountMenuItem>
              )}

              <AccountMenuItem
                href="/profile"
                icon={<Settings size={16} />}
                onClick={closeMenu}
              >
                Profile Settings
              </AccountMenuItem>
            </motion.div>

            <div className="border-t border-slate-100 bg-slate-50/70 p-2">
              <motion.button
                type="button"
                role="menuitem"
                onClick={onLogoutClick}
                disabled={loggingOut}
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { backgroundColor: "rgba(254, 242, 242, 1)" }
                }
                whileTap={
                  shouldReduceMotion
                    ? undefined
                    : { scale: 0.98 }
                }
                className="group flex w-full items-center gap-2.5 rounded-lg border border-transparent px-2.5 py-2 text-left transition-all duration-200 hover:border-red-100 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-500 transition-colors group-hover:bg-red-100">
                  <LogOut size={16} />
                </span>

                <span className="flex-1 text-[12px] font-bold text-red-600">
                  {loggingOut ? "Logging out..." : "Logout"}
                </span>

                <ArrowRight
                  size={13}
                  className="text-red-300 transition-transform group-hover:translate-x-1"
                />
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
  const shouldReduceMotion = useReducedMotion();
  const closeMenu = () => setMobileMenuOpen(false);

  const appointmentLink = user
    ? getAppointmentLink(user.role)
    : null;

  return (
    <AnimatePresence initial={false}>
      {mobileMenuOpen && (
        <motion.div
          variants={mobileMenuVariants}
          initial={shouldReduceMotion ? false : "hidden"}
          animate="visible"
          exit={shouldReduceMotion ? undefined : "exit"}
          className="overflow-hidden border-t border-slate-200/70 bg-white/95 backdrop-blur-2xl xl:hidden"
        >
          <div className="mx-auto max-w-7xl space-y-3 px-4 py-4 sm:px-6 lg:px-8">
            <motion.nav
              aria-label="Mobile navigation"
              variants={mobileListVariants}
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

            <div className="border-t border-slate-100" />

            {!user ? (
              <motion.div
                variants={mobileListVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-2 gap-3"
              >
                <motion.div variants={mobileItemVariants}>
                  <Link
                    href="/login"
                    onClick={closeMenu}
                    className="block rounded-full border border-slate-200 py-3 text-center text-sm font-semibold text-slate-700 transition-colors hover:border-[#1746A2]/30 hover:bg-[#1746A2]/[0.04] hover:text-[#1746A2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2]"
                  >
                    Login
                  </Link>
                </motion.div>

                <motion.div variants={mobileItemVariants}>
                  <Link
                    href="/register"
                    onClick={closeMenu}
                    className="group flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#1746A2] to-[#1E3A8A] py-3 text-sm font-bold text-white transition-all hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2] focus-visible:ring-offset-2"
                  >
                    Register
                    <ArrowRight size={15} />
                  </Link>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.28,
                  ease: smoothEase,
                }}
                className="space-y-2"
              >
                <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-gradient-to-br from-[#1746A2]/[0.04] to-[#0D9488]/[0.04] p-3">
                  <Avatar className="h-11 w-11 ring-2 ring-white">
                    <AvatarImage src={user.image} alt={user.name} />
                    <AvatarFallback className="bg-[#1746A2]/10 font-bold text-[#1746A2]">
                      {initials}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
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
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-[#1746A2]/[0.06] hover:text-[#1746A2]"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>

                {appointmentLink && (
                  <Link
                    href={appointmentLink}
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-[#1746A2]/[0.06] hover:text-[#1746A2]"
                  >
                    <CalendarDays size={18} />
                    {user.role === "Operator"
                      ? "Schedule Queue"
                      : "My Appointments"}
                  </Link>
                )}

                <Link
                  href="/profile"
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-[#1746A2]/[0.06] hover:text-[#1746A2]"
                >
                  <Settings size={18} />
                  Profile Settings
                </Link>

                <motion.button
                  type="button"
                  onClick={onLogoutClick}
                  disabled={loggingOut}
                  whileTap={
                    shouldReduceMotion
                      ? undefined
                      : { scale: 0.98 }
                  }
                  className="flex w-full items-center gap-3 rounded-xl border border-transparent px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:border-red-100 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <LogOut size={18} />
                  {loggingOut ? "Logging out..." : "Logout"}
                </motion.button>
              </motion.div>
            )}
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

  const shouldReduceMotion = useReducedMotion();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  const initials = user ? getInitials(user.name) : "CS";

  // Scroll shadow and keyboard dismissal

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

  // Close profile dropdown on outside click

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

  // Announcement dismissal

  const dismissAnnouncement = () => {
    setAnnouncementVisible(false);
  };

  // Better Auth Logout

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
      variants={headerVariants}
      initial={shouldReduceMotion ? false : "hidden"}
      animate="visible"
      className={`sticky top-0 z-50 w-full border-b border-white/50 bg-white/85 backdrop-blur-xl transition-[box-shadow,backdrop-filter] duration-300 ${
        scrolled
          ? "shadow-lg shadow-slate-900/[0.07] backdrop-blur-2xl"
          : "shadow-sm shadow-slate-900/[0.02]"
      }`}
    >
      {/* Announcement Bar */}

      <AnimatePresence initial={false}>
        {announcementVisible && (
          <motion.div
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, y: -8 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              shouldReduceMotion
                ? undefined
                : { opacity: 0, y: -8 }
            }
            transition={{
              duration: 0.25,
              ease: smoothEase,
            }}
            className="relative overflow-hidden bg-gradient-to-r from-[#1746A2] via-[#1E3A8A] to-[#1746A2] text-white"
          >
            <div className="relative mx-auto flex min-h-[24px] max-w-7xl items-center justify-center gap-1.5 px-10 text-center text-[9px] font-medium tracking-wide sm:text-[10px]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-300" />

              <Activity size={11} />

              <span>
                Better Healthcare, Connected Care.
                <span className="ml-1 hidden text-white/75 sm:inline">
                  Discover trusted medical specialists with CareSync.
                </span>
              </span>

              <motion.button
                type="button"
                onClick={dismissAnnouncement}
                aria-label="Dismiss announcement"
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { rotate: 90 }
                }
                whileTap={
                  shouldReduceMotion
                    ? undefined
                    : { scale: 0.9 }
                }
                transition={springTransition}
                className="absolute right-4 rounded-full p-0.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X size={11} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Navigation */}

      <div className="mx-auto flex h-[54px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <CareSyncLogo />

        {/* Desktop Links */}

        <motion.nav
          aria-label="Main navigation"
          variants={navContainerVariants}
          initial={shouldReduceMotion ? false : "hidden"}
          animate="visible"
          className="hidden items-center gap-0 xl:flex"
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

        <div className="hidden items-center gap-2 xl:flex">
          {isPending ? (
            <div className="h-8 w-24 animate-pulse rounded-full bg-slate-100" />
          ) : !user ? (
            <>
              <motion.div
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { y: -1 }
                }
                whileTap={
                  shouldReduceMotion
                    ? undefined
                    : { scale: 0.98 }
                }
                transition={springTransition}
              >
                <Link
                  href="/login"
                  className="block rounded-full border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:border-[#1746A2]/30 hover:bg-[#1746A2]/[0.04] hover:text-[#1746A2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2]"
                >
                  Login
                </Link>
              </motion.div>

              <motion.div
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { y: -2 }
                }
                whileTap={
                  shouldReduceMotion
                    ? undefined
                    : { scale: 0.98 }
                }
                transition={springTransition}
                className="group relative overflow-hidden rounded-full shadow-md shadow-[#1746A2]/20 transition-shadow duration-300 hover:shadow-lg hover:shadow-[#1746A2]/25"
              >
                <Link
                  href="/register"
                  className="relative flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#1746A2] to-[#1E3A8A] px-3.5 py-2 text-[11px] font-bold text-white transition-all hover:from-[#1E3A8A] hover:to-[#1746A2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2] focus-visible:ring-offset-2"
                >
                  Register

                  <motion.span
                    className="flex"
                    whileHover={
                      shouldReduceMotion
                        ? undefined
                        : { x: 3 }
                    }
                    transition={springTransition}
                  >
                    <ArrowRight size={13} />
                  </motion.span>
                </Link>
              </motion.div>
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
          whileHover={
            shouldReduceMotion
              ? undefined
              : { scale: 1.04 }
          }
          whileTap={
            shouldReduceMotion
              ? undefined
              : { scale: 0.94 }
          }
          transition={springTransition}
          className="rounded-lg border border-slate-200 p-2 text-[#1746A2] transition-colors hover:border-[#1746A2]/30 hover:bg-[#1746A2]/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2] xl:hidden"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={mobileMenuOpen ? "close" : "menu"}
              initial={
                shouldReduceMotion
                  ? false
                  : { opacity: 0, rotate: -45, scale: 0.8 }
              }
              animate={{
                opacity: 1,
                rotate: 0,
                scale: 1,
              }}
              exit={
                shouldReduceMotion
                  ? undefined
                  : { opacity: 0, rotate: 45, scale: 0.8 }
              }
              transition={{
                duration: 0.18,
                ease: smoothEase,
              }}
              className="flex"
            >
              {mobileMenuOpen ? (
                <X size={19} />
              ) : (
                <Menu size={19} />
              )}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Mobile Navigation */}

      <MobileMenu
        user={user}
        loggingOut={loggingOut}
        onLogoutClick={handleLogout}
        initials={initials}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        pathname={pathname}
      />

      {/* Bottom Gradient Accent */}

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-[#1746A2]/35 to-transparent"
        initial={false}
        animate={{
          opacity: scrolled ? 1 : 0,
        }}
        transition={{
          duration: 0.25,
          ease: "easeOut",
        }}
      />
    </motion.header>
  );
}
