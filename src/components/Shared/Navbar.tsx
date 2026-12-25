"use client";

import { useEffect, useRef, useState } from "react";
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

// Types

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

// Brand and navigation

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

// Case-insensitive so a role edited directly in MongoDB ("admin",
// "OPERATOR", ...) still maps to the canonical badge instead of "User".
const normalizeRole = (role: unknown): UserRole => {
  if (typeof role !== "string") return "User";

  const value = role.trim().toLowerCase();

  if (value === "admin") return "Admin";
  if (value === "operator") return "Operator";

  return "User";
};

// Motion variants

const headerVariants: Variants = {
  hidden: { opacity: 0, y: -8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

const navContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.08,
    },
  },
};

const navItemVariants: Variants = {
  hidden: { opacity: 0, y: -6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: "easeOut" },
  },
};

const dropdownVariants: Variants = {
  hidden: { opacity: 0, y: 8, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.2, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    y: 6,
    scale: 0.98,
    transition: { duration: 0.14, ease: "easeIn" },
  },
};

const dropdownListVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.04, delayChildren: 0.03 },
  },
};

const dropdownItemVariants: Variants = {
  hidden: { opacity: 0, x: -5 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.18, ease: "easeOut" },
  },
};

const mobileMenuVariants: Variants = {
  hidden: { opacity: 0, height: 0 },
  visible: {
    opacity: 1,
    height: "auto",
    transition: {
      height: { duration: 0.25, ease: "easeInOut" },
      opacity: { duration: 0.2, ease: "easeOut" },
    },
  },
  exit: {
    opacity: 0,
    height: 0,
    transition: {
      height: { duration: 0.22, ease: "easeInOut" },
      opacity: { duration: 0.15, ease: "easeIn" },
    },
  },
};

const mobileListVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.05, delayChildren: 0.04 },
  },
};

const mobileItemVariants: Variants = {
  hidden: { opacity: 0, y: -8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: "easeOut" },
  },
};

const springHover = {
  type: "spring" as const,
  stiffness: 350,
  damping: 28,
};

// Helpers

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

// CareSync Logo

function CareSyncLogo() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className="relative flex shrink-0 items-center"
      whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
      transition={springHover}
    >
      {!shouldReduceMotion && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(23,70,162,0.16),transparent_70%)] blur-xl"
          animate={{ opacity: [0.15, 0.25, 0.15] }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}

      <Link
        href="/"
        aria-label="CareSync Home"
        className="group relative flex items-center gap-2.5"
      >
        <motion.svg
          viewBox="0 0 112 92"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 w-12 shrink-0"
          whileHover={shouldReduceMotion ? undefined : { rotate: -3 }}
          transition={springHover}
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
            animate={shouldReduceMotion ? undefined : { scale: [1, 1.08, 1] }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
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
          <span className="flex items-center gap-1.5 text-[22px] font-extrabold leading-none tracking-[-1.2px]">
            <motion.span
              className="bg-gradient-to-r from-[#1746A2] via-[#0D9488] to-[#1746A2] bg-[length:200%_100%] bg-clip-text text-transparent"
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { backgroundPosition: ["0% 50%", "100% 50%"] }
              }
              transition={{ duration: 0.8, ease: "easeInOut" }}
            >
              CareSync
            </motion.span>

            <span className="relative flex h-2 w-2">
              <motion.span
                className="absolute h-full w-full rounded-full bg-emerald-400"
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { scale: [1, 2.2], opacity: [0.6, 0] }
                }
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
              <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
            </span>

            <motion.span
              aria-label="Verified healthcare platform"
              className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-blue-50 text-[#1746A2] opacity-0 transition-opacity group-hover:opacity-100"
              whileHover={
                shouldReduceMotion ? undefined : { scale: 1.15, rotate: 8 }
              }
              transition={springHover}
            >
              <ShieldCheck size={11} />
            </motion.span>
          </span>

          <span className="mt-1.5 text-[8px] font-semibold uppercase tracking-[1.8px] text-slate-500">
            Connected Healthcare
          </span>
        </span>
      </Link>
    </motion.div>
  );
}

// Role Badge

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
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={springHover}
        whileHover={shouldReduceMotion ? undefined : { y: -1 }}
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${roleStyles[role]}`}
      >
        <ShieldCheck size={12} />
        {role}
      </motion.span>

      {pending && (
        <span className="pl-1 text-[9px] font-semibold text-amber-600">
          Verification Pending
        </span>
      )}
    </span>
  );
}

// Animated Navigation Link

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
          className={`group relative flex items-center justify-between overflow-hidden rounded-xl border-l-[3px] px-4 py-3 text-sm font-semibold transition-colors ${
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
              transition={springHover}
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
        className={`group relative flex items-center gap-1.5 rounded-full px-2.5 py-2 text-[12px] font-semibold transition-colors duration-200 2xl:px-3 2xl:text-[13px] ${
          active ? "text-[#1746A2]" : "text-slate-600 hover:text-[#1746A2]"
        }`}
      >
        {active ? (
          <motion.span
            layoutId="caresync-active-link"
            className="absolute inset-0 rounded-full bg-gradient-to-r from-[#1746A2]/[0.10] to-[#0D9488]/[0.08]"
            transition={springHover}
          />
        ) : (
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[#1746A2]/[0.06]"
            initial={false}
            animate={{ opacity: 0, scale: 0.96 }}
            whileHover={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          />
        )}

        <span className="relative z-10 flex items-center gap-1.5">
          {name}

          {isAI && (
            <motion.span
              className="flex items-center gap-0.5 rounded-full bg-[#1746A2]/10 px-1.5 py-0.5 text-[8px] font-extrabold text-[#1746A2]"
              whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
              transition={springHover}
            >
              <Sparkles size={9} />
              AI
            </motion.span>
          )}
        </span>

        {active && (
          <motion.span
            layoutId="caresync-active-underline"
            className="absolute -bottom-1 left-1/2 z-10 h-[2px] w-5 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#1746A2] to-[#0D9488]"
            transition={springHover}
          />
        )}
      </Link>
    </motion.div>
  );
}

// Account Menu Item

type AccountMenuItemProps = {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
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

        <ArrowRight
          size={13}
          className="shrink-0 text-slate-300 opacity-0 transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100"
        />
      </Link>
    </motion.div>
  );
}

// User Dropdown

type UserDropdownProps = {
  user: NavbarUser;
  loggingOut: boolean;
  onLogoutClick: () => void;
  initials: string;
  profileMenuOpen: boolean;
  setProfileMenuOpen: (open: boolean) => void;
  profileRef: React.RefObject<HTMLDivElement | null>;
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
      {/* Profile Trigger */}

      <motion.button
        type="button"
        onClick={() => setProfileMenuOpen(!profileMenuOpen)}
        aria-expanded={profileMenuOpen}
        aria-haspopup="menu"
        aria-label="Open profile menu"
        whileHover={shouldReduceMotion ? undefined : { y: -1 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
        transition={springHover}
        className={`group flex items-center gap-2 rounded-full border py-1 pl-1 pr-2.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2] ${
          profileMenuOpen
            ? "border-[#1746A2]/30 bg-white shadow-md shadow-[#1746A2]/[0.08]"
            : "border-slate-200 bg-white/80 hover:border-[#1746A2]/30 hover:bg-white hover:shadow-md"
        }`}
      >
        <span className="relative">
          <Avatar className="h-10 w-10 ring-2 ring-white">
            <AvatarImage src={user.image} alt={user.name} />
            <AvatarFallback className="bg-gradient-to-br from-[#1746A2]/15 to-[#0D9488]/15 text-[11px] font-extrabold text-[#1746A2]">
              {initials}
            </AvatarFallback>
          </Avatar>

          <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full border-2 border-white bg-emerald-500" />
        </span>

        <span className="min-w-0 text-left">
          <span className="block max-w-[120px] truncate text-[13px] font-bold text-slate-800">
            {user.name}
          </span>

          <span className="mt-0.5 block text-[11px] font-semibold text-slate-500">
            {getRoleLabel(user.role)}
          </span>
        </span>

        <motion.span
          animate={{ rotate: profileMenuOpen ? 180 : 0 }}
          transition={springHover}
          className="ml-0.5 flex text-slate-400 transition-colors group-hover:text-[#1746A2]"
        >
          <ChevronDown size={14} />
        </motion.span>
      </motion.button>

      {/* Compact Dropdown Panel */}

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
            {/* Top Accent */}

            <div className="h-[3px] w-full bg-gradient-to-r from-[#1746A2] via-[#0D9488] to-[#1746A2]" />

            {/* Compact User Information */}

            <div className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-br from-[#1746A2]/[0.045] via-white to-[#0D9488]/[0.05] px-3.5 py-3">
              <div className="pointer-events-none absolute -right-8 -top-10 h-24 w-24 rounded-full bg-[#1746A2]/[0.06] blur-2xl" />

              <div className="relative flex items-center gap-2.5">
                <Avatar className="h-12 w-12 shrink-0 ring-2 ring-white shadow-sm">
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

            {/* Navigation Items */}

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

            {/* Logout Section */}

            <div className="border-t border-slate-100 bg-slate-50/70 p-2">
              <motion.button
                type="button"
                role="menuitem"
                onClick={onLogoutClick}
                disabled={loggingOut}
                whileHover={shouldReduceMotion ? undefined : { scale: 1.01 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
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

// Mobile Menu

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

  const appointmentLink = user ? getAppointmentLink(user.role) : null;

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
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={springHover}
                className="space-y-2"
              >
                {/* Mobile User Information */}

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

                <button
                  type="button"
                  onClick={onLogoutClick}
                  disabled={loggingOut}
                  className="flex w-full items-center gap-3 rounded-xl border border-transparent px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:border-red-100 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <LogOut size={18} />
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Main Navbar

export default function Navbar({ user: propUser = null }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = useSession();
  const sessionUser = session?.user;

  // Better Auth session is the source of truth.
  // Use the prop user only while the session is loading.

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

  // Close menus after route navigation (state adjusted during render, which
  // React recommends over resetting state inside an effect).
  const [lastPathname, setLastPathname] = useState(pathname);

  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  }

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

      router.replace("");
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
            initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              shouldReduceMotion
                ? undefined
                : { opacity: 0, y: -6, scale: 0.99 }
            }
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative overflow-hidden bg-gradient-to-r from-[#1746A2] via-[#1E3A8A] to-[#1746A2] text-white"
          >
            {!shouldReduceMotion && (
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                animate={{ x: ["-120%", "240%"] }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
            )}

            <div className="relative mx-auto flex min-h-[30px] max-w-7xl items-center justify-center gap-2 px-10 text-center text-[10px] font-medium tracking-wide sm:text-[11px]">
              <span className="relative flex h-2 w-2 shrink-0">
                {!shouldReduceMotion && (
                  <motion.span
                    className="absolute h-full w-full rounded-full bg-emerald-300"
                    animate={{
                      scale: [1, 2, 1],
                      opacity: [0.6, 0, 0.6],
                    }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                )}

                <span className="relative h-2 w-2 rounded-full bg-emerald-300" />
              </span>

              <Activity size={13} />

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
                  shouldReduceMotion ? undefined : { scale: 1.12, rotate: 90 }
                }
                whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
                transition={springHover}
                className="absolute right-4 rounded-full p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X size={13} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Navigation */}

      <div className="mx-auto flex h-[66px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <CareSyncLogo />

        {/* Desktop Links */}

        <motion.nav
          aria-label="Main navigation"
          variants={navContainerVariants}
          initial={shouldReduceMotion ? false : "hidden"}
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

        <div className="hidden items-center gap-3 xl:flex">
          {isPending ? (
            <div className="h-10 w-28 animate-pulse rounded-full bg-slate-100" />
          ) : !user ? (
            <>
              <motion.div
                whileHover={shouldReduceMotion ? undefined : { y: -1 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                transition={springHover}
              >
                <Link
                  href="/login"
                  className="block rounded-full border border-slate-200 px-4 py-2 text-[13px] font-semibold text-slate-700 transition-colors hover:border-[#1746A2]/30 hover:bg-[#1746A2]/[0.04] hover:text-[#1746A2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2]"
                >
                  Login
                </Link>
              </motion.div>

              <motion.div
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                transition={springHover}
                className="group relative overflow-hidden rounded-full shadow-md shadow-[#1746A2]/20 hover:shadow-lg hover:shadow-[#1746A2]/25"
              >
                {!shouldReduceMotion && (
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/2 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    initial={{ x: "-150%" }}
                    whileHover={{ x: "300%" }}
                    transition={{
                      duration: 0.65,
                      ease: "easeInOut",
                    }}
                  />
                )}

                <Link
                  href="/register"
                  className="relative flex items-center gap-2 rounded-full bg-gradient-to-r from-[#1746A2] to-[#1E3A8A] px-5 py-2.5 text-[13px] font-bold text-white transition-all hover:from-[#1E3A8A] hover:to-[#1746A2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2] focus-visible:ring-offset-2"
                >
                  Register
                  <motion.span
                    className="flex"
                    whileHover={shouldReduceMotion ? undefined : { x: 4 }}
                    transition={springHover}
                  >
                    <ArrowRight size={15} />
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
          whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
          transition={springHover}
          className="rounded-xl border border-slate-200 p-2.5 text-[#1746A2] transition-colors hover:border-[#1746A2]/30 hover:bg-[#1746A2]/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2] xl:hidden"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={mobileMenuOpen ? "close" : "menu"}
              initial={
                shouldReduceMotion
                  ? false
                  : { opacity: 0, rotate: -90, scale: 0.8 }
              }
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={
                shouldReduceMotion
                  ? undefined
                  : { opacity: 0, rotate: 90, scale: 0.8 }
              }
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="flex"
            >
              {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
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
        animate={{ opacity: scrolled ? 1 : 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      />
    </motion.header>
  );
}
