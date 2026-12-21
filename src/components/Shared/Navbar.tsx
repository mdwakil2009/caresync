"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

// Types

type UserRole = "Admin" | "Operator" | "User";

type NavbarUser = {
  name: string;
  email: string;
  role: UserRole;
  image?: string;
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

// Reusable motion variants

const headerVariants: Variants = {
  hidden: { opacity: 0, y: -8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

// Staggered entrance for navigation items.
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

// Dropdown entrance and exit.
const dropdownVariants: Variants = {
  hidden: { opacity: 0, y: 8, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.18, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    y: 6,
    scale: 0.97,
    transition: { duration: 0.14, ease: "easeIn" },
  },
};

// Staggered dropdown items.
const dropdownListVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.04, delayChildren: 0.04 },
  },
};

const dropdownItemVariants: Variants = {
  hidden: { opacity: 0, x: -6 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.18, ease: "easeOut" },
  },
};

// Mobile navigation entrance.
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

// Mobile links enter one after another.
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

// Reusable spring settings for interactive elements.
const springHover = {
  type: "spring" as const,
  stiffness: 350,
  damping: 28,
};

const springTap = {
  type: "spring" as const,
  stiffness: 400,
  damping: 30,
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

function getAppointmentLink(role: UserRole) {
  return role === "Operator"
    ? "/dashboard/operator/queue"
    : "/dashboard/patient/appointments";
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
      {/* Subtle breathing glow behind the logo. */}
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
          whileHover={
            shouldReduceMotion ? undefined : { rotate: -3 }
          }
          transition={springHover}
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="care-heart"
              x1="42"
              y1="42"
              x2="70"
              y2="65"
            >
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

          {/* Heart pulse. */}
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
            animate={
              shouldReduceMotion
                ? undefined
                : { scale: [1, 1.08, 1] }
            }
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
            {/* Wordmark shimmer on hover. */}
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

            {/* Live pulse dot. */}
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

            {/* Verified micro-badge. */}
            <motion.span
              aria-label="Verified healthcare platform"
              className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-blue-50 text-[#1746A2] opacity-0 transition-opacity group-hover:opacity-100"
              initial={false}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { scale: 1.15, rotate: 8 }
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

// -----------------------------------------------------------------------------
// Role Badge
// -----------------------------------------------------------------------------

function RoleBadge({ role }: { role: UserRole }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.span
      key={role}
      initial={
        shouldReduceMotion ? false : { opacity: 0, scale: 0.8 }
      }
      animate={{ opacity: 1, scale: 1 }}
      transition={springHover}
      whileHover={shouldReduceMotion ? undefined : { y: -1 }}
      className={`group inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${roleStyles[role]}`}
    >
      <motion.span
        className="flex"
        whileHover={
          shouldReduceMotion
            ? undefined
            : { rotate: [0, -8, 8, 0] }
        }
        transition={{ duration: 0.3 }}
      >
        <ShieldCheck size={12} />
      </motion.span>
      {getRoleLabel(role)}
    </motion.span>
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
          active
            ? "text-[#1746A2]"
            : "text-slate-600 hover:text-[#1746A2]"
        }`}
      >
        {/* Hover background and active pill share the same layout. */}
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
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { scale: 1.08, boxShadow: "0 0 12px rgba(23,70,162,0.18)" }
              }
              transition={springHover}
            >
              <motion.span
                className="flex"
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { rotate: 15, scale: 1.15 }
                }
                transition={springHover}
              >
                <Sparkles size={9} />
              </motion.span>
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
        className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-[#1746A2]/[0.06] hover:text-[#1746A2]"
      >
        <motion.span
          className="flex"
          whileHover={{ x: 3 }}
          transition={springHover}
        >
          {icon}
        </motion.span>
        {children}
      </Link>
    </motion.div>
  );
}

// User Dropdown
type UserDropdownProps = {
  user: NavbarUser;
  onLogout?: () => Promise<void> | void;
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
  onLogout,
  onLogoutClick,
  initials,
  profileMenuOpen,
  setProfileMenuOpen,
  profileRef,
}: UserDropdownProps) {
  const shouldReduceMotion = useReducedMotion();

  const closeMenu = () => setProfileMenuOpen(false);

  return (
    <div ref={profileRef} className="relative">
      <motion.button
        type="button"
        onClick={() => setProfileMenuOpen(!profileMenuOpen)}
        aria-expanded={profileMenuOpen}
        aria-haspopup="menu"
        aria-label="Open profile menu"
        whileHover={shouldReduceMotion ? undefined : { y: -1 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
        transition={springHover}
        className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 py-1.5 pl-1.5 pr-3 transition-colors hover:border-[#1746A2]/30 hover:bg-[#1746A2]/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1746A2]"
      >
        <motion.span
          className="relative flex rounded-full"
          animate={
            profileMenuOpen && !shouldReduceMotion
              ? { boxShadow: ["0 0 0 0px rgba(23,70,162,0.15)", "0 0 0 5px rgba(23,70,162,0)"] }
              : { boxShadow: "0 0 0 0px rgba(23,70,162,0)" }
          }
          transition={{
            duration: 1.4,
            repeat: profileMenuOpen && !shouldReduceMotion ? Infinity : 0,
          }}
        >
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.image} alt={user.name} />
            <AvatarFallback className="bg-[#1746A2]/10 text-xs font-bold text-[#1746A2]">
              {initials}
            </AvatarFallback>
          </Avatar>
        </motion.span>

        <span className="text-left">
          <span className="block max-w-[100px] truncate text-xs font-bold text-slate-800">
            {user.name}
          </span>
          <span className="text-[10px] font-medium text-slate-500">
            {getRoleLabel(user.role)}
          </span>
        </span>

        <motion.span
          className="flex text-slate-500"
          animate={{ rotate: profileMenuOpen ? 180 : 0 }}
          transition={springHover}
        >
          <ChevronDown size={14} />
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
            className="absolute right-0 top-[calc(100%+12px)] z-50 w-64 origin-top-right overflow-hidden rounded-2xl border border-slate-200/70 bg-white/95 shadow-xl shadow-slate-900/10 backdrop-blur-xl"
          >
            <div className="border-b border-slate-100 bg-slate-50/80 p-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={user.image} alt={user.name} />
                  <AvatarFallback className="bg-[#1746A2]/10 font-bold text-[#1746A2]">
                    {initials}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="mt-3">
                <RoleBadge role={user.role} />
              </div>
            </div>

            <motion.div
              variants={dropdownListVariants}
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

              <AccountMenuItem
                href={getAppointmentLink(user.role)}
                icon={<CalendarDays size={17} />}
                onClick={closeMenu}
              >
                {user.role === "Operator"
                  ? "Schedule Queue"
                  : "My Appointments"}
              </AccountMenuItem>

              <AccountMenuItem
                href="/profile"
                icon={<Settings size={17} />}
                onClick={closeMenu}
              >
                Profile Settings
              </AccountMenuItem>

              <motion.div
                variants={dropdownItemVariants}
                className="my-1 border-t border-slate-100"
              />

              <motion.div variants={dropdownItemVariants}>
                <motion.button
                  type="button"
                  role="menuitem"
                  onClick={onLogoutClick}
                  disabled={!onLogout || loggingOut}
                  whileHover={
                    shouldReduceMotion
                      ? undefined
                      : { backgroundColor: "rgba(254,242,242,1)" }
                  }
                  whileTap={
                    shouldReduceMotion ? undefined : { scale: 0.98 }
                  }
                  className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <motion.span
                    className="flex"
                    whileHover={
                      shouldReduceMotion
                        ? undefined
                        : { x: [0, -2, 2, 0] }
                    }
                    transition={{ duration: 0.3 }}
                  >
                    <LogOut size={17} />
                  </motion.span>
                  {loggingOut ? "Logging out..." : "Logout"}
                </motion.button>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Mobile Menu
type MobileMenuProps = {
  user: NavbarUser | null;
  onLogout?: () => Promise<void> | void;
  loggingOut: boolean;
  onLogoutClick: () => void;
  initials: string;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  pathname: string;
};

function MobileMenu({
  user,
  onLogout,
  loggingOut,
  onLogoutClick,
  initials,
  mobileMenuOpen,
  setMobileMenuOpen,
  pathname,
}: MobileMenuProps) {
  const shouldReduceMotion = useReducedMotion();

  const closeMenu = () => setMobileMenuOpen(false);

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
                <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
                  <Avatar className="h-10 w-10">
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

                  <RoleBadge role={user.role} />
                </div>

                <Link
                  href={getDashboardLink(user.role)}
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-[#1746A2]/[0.06] hover:text-[#1746A2]"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>

                <Link
                  href={getAppointmentLink(user.role)}
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-[#1746A2]/[0.06] hover:text-[#1746A2]"
                >
                  <CalendarDays size={18} />
                  {user.role === "Operator"
                    ? "Schedule Queue"
                    : "My Appointments"}
                </Link>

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
                  disabled={!onLogout || loggingOut}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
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
export default function Navbar({
  user = null,
  onLogout,
}: NavbarProps) {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  const initials = user ? getInitials(user.name) : "CS";

  // Scroll shadow and keyboard dismissal.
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

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Close menus after route navigation.
  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  }, [pathname]);

  // Close profile dropdown when clicking outside.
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

  // Announcement closes only until the component is refreshed.
  const dismissAnnouncement = () => {
    setAnnouncementVisible(false);
  };

  // Preserve the existing logout callback and toast behavior.
  const handleLogout = async () => {
    if (!onLogout || loggingOut) return;

    try {
      setLoggingOut(true);
      await onLogout();

      toast.success("Logged out successfully.");
      setProfileMenuOpen(false);
      setMobileMenuOpen(false);
    } catch {
      toast.error("Logout failed. Please try again.");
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
                : { opacity: 0, y: -6 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              shouldReduceMotion
                ? undefined
                : { opacity: 0, y: -6, scale: 0.99 }
            }
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative overflow-hidden bg-gradient-to-r from-[#1746A2] via-[#1E3A8A] to-[#1746A2] text-white"
          >
            {/* Transform-based shimmer sweep. */}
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
                    animate={{ scale: [1, 2, 1], opacity: [0.6, 0, 0.6] }}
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
                  shouldReduceMotion
                    ? undefined
                    : { scale: 1.12, rotate: 90 }
                }
                whileTap={
                  shouldReduceMotion ? undefined : { scale: 0.9 }
                }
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
          {!user ? (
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
                whileHover={
                  shouldReduceMotion ? undefined : { y: -2 }
                }
                whileTap={
                  shouldReduceMotion ? undefined : { scale: 0.97 }
                }
                transition={springHover}
                className="group relative overflow-hidden rounded-full shadow-md shadow-[#1746A2]/20 hover:shadow-lg hover:shadow-[#1746A2]/25"
              >
                {/* Register button shine sweep. */}
                {!shouldReduceMotion && (
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/2 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    initial={{ x: "-150%" }}
                    whileHover={{ x: "300%" }}
                    transition={{ duration: 0.65, ease: "easeInOut" }}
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
              onLogout={onLogout}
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
        onLogout={onLogout}
        loggingOut={loggingOut}
        onLogoutClick={handleLogout}
        initials={initials}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        pathname={pathname}
      />

      {/* Scroll-aware bottom gradient accent. */}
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