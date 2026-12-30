
"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import { motion, MotionConfig } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  CircleUserRound,
  Copy,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";

import { notify } from "@/lib/toast";
import { authClient, useSession } from "@/lib/auth-client";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import DashboardStatusBadge from "@/components/dashboard/shared/DashboardStatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

/* -------------------------------------------------------
   Styles
------------------------------------------------------- */

const inputClass =
  "h-12 rounded-xl border-slate-200 bg-slate-50/70 px-4 text-sm text-slate-800 shadow-none transition-all placeholder:text-slate-400 hover:border-teal-300 focus-visible:border-teal-600 focus-visible:bg-white focus-visible:ring-[3px] focus-visible:ring-teal-600/10";

const cardClass =
  "rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_24px_-12px_rgba(15,47,65,0.12)]";

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: {
    duration: 0.4,
    ease: [0.22, 1, 0.36, 1] as const,
  },
};

const tabs = [
  {
    value: "profile",
    label: "Personal Profile",
    icon: UserRound,
  },
  {
    value: "security",
    label: "Security",
    icon: ShieldCheck,
  },
  {
    value: "notifications",
    label: "Notifications",
    icon: Bell,
  },
];

type SessionUser = NonNullable<
  ReturnType<typeof useSession>["data"]
>["user"];

/* -------------------------------------------------------
   Main Component
------------------------------------------------------- */

export default function AdminProfileContent() {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  if (isPending) {
    return <ProfileSkeleton />;
  }

  if (!user) {
    return <ProfileUnavailable />;
  }

  return <AdminProfileForm key={user.id} user={user} />;
}

/* -------------------------------------------------------
   Admin Profile Form
------------------------------------------------------- */

function AdminProfileForm({ user }: { user: SessionUser }) {
  const [activeTab, setActiveTab] = useState("profile");

  const [name, setName] = useState(user.name ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [bio, setBio] = useState(user.bio ?? "");
  const [image, setImage] = useState(user.image ?? "");

  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const isDirty =
    name !== (user.name ?? "") ||
    phone !== (user.phone ?? "") ||
    bio !== (user.bio ?? "") ||
    image !== (user.image ?? "");

  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const checklist = [
    {
      label: "Full name",
      done: Boolean(name.trim()),
    },
    {
      label: "Profile photo",
      done: Boolean(image.trim()),
    },
    {
      label: "Phone number",
      done: Boolean(phone.trim()),
    },
    {
      label: "Personal bio",
      done: Boolean(bio.trim()),
    },
  ];

  const completion = Math.round(
    (checklist.filter((item) => item.done).length / checklist.length) * 100,
  );

  const passwordStrength = [
    newPassword.length >= 8,
    /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword),
    /\d/.test(newPassword),
    /[^A-Za-z0-9]/.test(newPassword),
  ].filter(Boolean).length;

  /* Profile Update */

  const handleProfileUpdate = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!name.trim()) {
      notify.error("Name is required.");
      return;
    }

    try {
      setSaving(true);

      const { error } = await authClient.updateUser({
        name: name.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
        image: image.trim() || null,
      });

      if (error) {
        throw new Error(error.message || "Unable to update profile.");
      }

      notify.success("Profile updated successfully.");
    } catch (error) {
      notify.error(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  /* Password Update */

  const handlePasswordChange = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (newPassword.length < 6) {
      notify.error("Password must contain at least 6 characters.");
      return;
    }

    if (currentPassword === newPassword) {
      notify.error("Your new password must be different.");
      return;
    }

    try {
      setChangingPassword(true);

      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
      });

      if (error) {
        throw new Error(error.message || "Unable to change password.");
      }

      setCurrentPassword("");
      setNewPassword("");
      setShowCurrentPassword(false);
      setShowNewPassword(false);

      notify.success("Password changed successfully.");
    } catch (error) {
      notify.error(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setChangingPassword(false);
    }
  };

  /* Reset Profile */

  const resetForm = () => {
    setName(user.name ?? "");
    setPhone(user.phone ?? "");
    setBio(user.bio ?? "");
    setImage(user.image ?? "");
  };

  /* Copy Account ID */

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(user.id);
      notify.success("Account ID copied.");
    } catch {
      notify.error("Unable to copy account ID.");
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-6 pb-10">
        {/* Page Header */}

        <motion.div
          {...fadeUp}
          className="flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-teal-700">
              <Sparkles className="size-3.5" />
              Account Settings
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#16303F] sm:text-3xl">
              My Profile
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Manage your personal information, security and account
              preferences from one place.
            </p>
          </div>

          <DashboardStatusBadge tone="violet" icon={ShieldCheck}>
            Administrator
          </DashboardStatusBadge>
        </motion.div>

        {/* Main Layout */}

        <div className="grid items-start gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
          {/* LEFT SIDEBAR */}

          <aside className="space-y-5">
            {/* Profile Card */}

            <motion.section
              {...fadeUp}
              className={`${cardClass} overflow-hidden`}
            >
              <div className="h-24 bg-[#193F5B]" />

              <div className="px-5 pb-6">
                <div className="-mt-12 flex items-end justify-between gap-3">
                  <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-gradient-to-br from-[#193F5B] to-[#378A88] shadow-md">
                    {image ? (
                      <Image
                        src={image}
                        alt={name || "Administrator"}
                        width={96}
                        height={96}
                        unoptimized
                        className="size-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl font-bold text-white">
                        {initials || (
                          <UserRound className="size-8" />
                        )}
                      </span>
                    )}
                  </div>

                  <span className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1.5 text-[10px] font-bold text-emerald-700">
                    <CheckCircle2 className="size-3.5" />
                    Administrator
                  </span>
                </div>

                <h2 className="mt-4 truncate text-lg font-bold text-[#16303F]">
                  {user.name || "Administrator"}
                </h2>

                <p className="mt-1 flex items-start gap-2 break-all text-xs leading-5 text-slate-500">
                  <Mail className="mt-0.5 size-3.5 shrink-0 text-teal-700" />
                  {user.email}
                </p>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-600">
                      Profile completion
                    </span>

                    <span className="text-sm font-bold tabular-nums text-teal-700">
                      {completion}%
                    </span>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${completion}%` }}
                      transition={{
                        duration: 0.7,
                        ease: "easeOut",
                      }}
                      className="h-full rounded-full bg-[#378A88]"
                    />
                  </div>

                  <p className="mt-2 text-[11px] text-slate-400">
                    Complete your profile information.
                  </p>
                </div>
              </div>
            </motion.section>

            {/* Profile Checklist */}

            <motion.section
              {...fadeUp}
              className={`${cardClass} p-5`}
            >
              <SectionTitle
                icon={CheckCircle2}
                title="Profile Checklist"
                description="Your profile information"
              />

              <ul className="mt-5 space-y-3.5">
                {checklist.map(({ label, done }) => (
                  <li
                    key={label}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="text-xs font-medium text-slate-600">
                      {label}
                    </span>

                    <span
                      className={`flex size-5 items-center justify-center rounded-full ${
                        done
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-slate-100 text-slate-300"
                      }`}
                    >
                      {done ? (
                        <Check className="size-3.5" />
                      ) : (
                        <span className="size-1.5 rounded-full bg-current" />
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.section>

            {/* Account Information */}

            <motion.section
              {...fadeUp}
              className={`${cardClass} p-5`}
            >
              <SectionTitle
                icon={Fingerprint}
                title="Account Information"
                description="Your administrator identity"
              />

              <div className="mt-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Account ID
                </p>

                <div className="mt-2 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 pl-3">
                  <code className="min-w-0 flex-1 truncate text-xs text-slate-600">
                    {user.id}
                  </code>

                  <button
                    type="button"
                    onClick={copyId}
                    aria-label="Copy account ID"
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white hover:text-teal-700 hover:shadow-sm"
                  >
                    <Copy className="size-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#F0F8F7] p-3">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-700" />

                <p className="text-[11px] leading-5 text-[#315C5A]">
                  Your administrator permissions are managed securely
                  by CareSync.
                </p>
              </div>
            </motion.section>
          </aside>

          {/* RIGHT CONTENT */}

          <main className="min-w-0">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="space-y-5"
            >
              {/* Tabs Navigation */}

              <div className="overflow-x-auto pb-1">
                <TabsList className="h-auto min-w-full justify-start gap-1 rounded-xl border border-slate-200/80 bg-white p-1.5 shadow-sm sm:min-w-0">
                  {tabs.map(({ value, label, icon: Icon }) => (
                    <TabsTrigger
                      key={value}
                      value={value}
                      className="min-h-10 flex-1 gap-2 rounded-lg px-3 text-xs font-semibold text-slate-500 transition-all data-[state=active]:bg-[#193F5B] data-[state=active]:text-white data-[state=active]:shadow-sm sm:flex-none sm:px-5 sm:text-sm"
                    >
                      <Icon className="size-4 shrink-0" />
                      <span className="whitespace-nowrap">{label}</span>
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              {/* PERSONAL PROFILE TAB */}

              <TabsContent value="profile" className="mt-0">
                <motion.form
                  {...fadeUp}
                  onSubmit={handleProfileUpdate}
                  className={`${cardClass} p-5 sm:p-7`}
                >
                  <SectionTitle
                    icon={UserRound}
                    title="Personal Information"
                    description="Keep your administrator account information accurate and up to date."
                  />

                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <Field
                      label="Full Name"
                      htmlFor="admin-name"
                      icon={UserRound}
                    >
                      <Input
                        id="admin-name"
                        required
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Enter your full name"
                        className={`${inputClass} pl-10`}
                      />
                    </Field>

                    <Field
                      label="Phone Number"
                      htmlFor="admin-phone"
                      icon={Phone}
                    >
                      <Input
                        id="admin-phone"
                        type="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        placeholder="+880 1XXXXXXXXX"
                        className={`${inputClass} pl-10`}
                      />
                    </Field>

                    <div className="sm:col-span-2">
                      <Field
                        label="Email Address"
                        htmlFor="admin-email"
                        icon={Mail}
                      >
                        <Input
                          id="admin-email"
                          value={user.email}
                          readOnly
                          className={`${inputClass} cursor-not-allowed bg-slate-100 pl-10 text-slate-500`}
                        />
                      </Field>

                      <p className="mt-2 text-[11px] text-slate-400">
                        Your email address is managed by your authentication account.
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <Field
                        label="Profile Picture URL"
                        htmlFor="admin-image"
                        icon={UserRound}
                      >
                        <Input
                          id="admin-image"
                          type="url"
                          value={image}
                          onChange={(event) => setImage(event.target.value)}
                          placeholder="https://example.com/profile.jpg"
                          className={`${inputClass} pl-10`}
                        />
                      </Field>

                      <p className="mt-2 text-[11px] text-slate-400">
                        Add a publicly accessible image URL for your profile photo.
                      </p>

                      {image.trim() && (
                        <div className="mt-3 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                          <div className="size-11 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                            <Image
                              src={image}
                              alt="Profile preview"
                              width={44}
                              height={44}
                              unoptimized
                              className="size-full object-cover"
                            />
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-700">
                              Profile photo preview
                            </p>
                            <p className="mt-1 truncate text-[10px] text-slate-400">
                              {image}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <label
                          htmlFor="admin-bio"
                          className="text-[13px] font-semibold text-slate-700"
                        >
                          About Me
                        </label>

                        <span className="text-[11px] tabular-nums text-slate-400">
                          {bio.length} characters
                        </span>
                      </div>

                      <Textarea
                        id="admin-bio"
                        rows={5}
                        value={bio}
                        onChange={(event) => setBio(event.target.value)}
                        placeholder="Write a short introduction about yourself..."
                        className="min-h-32 resize-y rounded-xl border-slate-200 bg-slate-50/70 px-4 py-3 text-sm leading-7 text-slate-800 shadow-none placeholder:text-slate-400 focus-visible:border-teal-600 focus-visible:bg-white focus-visible:ring-[3px] focus-visible:ring-teal-600/10"
                      />
                    </div>
                  </div>

                  {/* Form Actions */}

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                    <p
                      className={`text-xs font-medium ${
                        isDirty ? "text-amber-600" : "text-slate-400"
                      }`}
                    >
                      {isDirty
                        ? "You have unsaved changes"
                        : "Your information is up to date"}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={resetForm}
                        disabled={!isDirty || saving}
                        className="h-11 gap-2 rounded-xl border-slate-200 px-4 text-xs font-semibold"
                      >
                        <RotateCcw className="size-4" />
                        Reset
                      </Button>

                      <SubmitButton
                        loading={saving}
                        disabled={!isDirty}
                        icon={Save}
                        label="Save Changes"
                        loadingLabel="Saving..."
                      />
                    </div>
                  </div>
                </motion.form>
              </TabsContent>

              {/* SECURITY TAB */}

              <TabsContent value="security" className="mt-0">
                <div className="space-y-5">
                  <motion.form
                    {...fadeUp}
                    onSubmit={handlePasswordChange}
                    className={`${cardClass} p-5 sm:p-7`}
                  >
                    <SectionTitle
                      icon={LockKeyhole}
                      title="Password & Security"
                      description="Update your password to keep your administrator account secure."
                    />

                    <div className="mt-6 max-w-xl space-y-5">
                      <Field
                        label="Current Password"
                        htmlFor="current-password"
                        icon={LockKeyhole}
                      >
                        <div className="relative">
                          <Input
                            id="current-password"
                            type={showCurrentPassword ? "text" : "password"}
                            required
                            autoComplete="current-password"
                            value={currentPassword}
                            onChange={(event) =>
                              setCurrentPassword(event.target.value)
                            }
                            placeholder="Enter current password"
                            className={`${inputClass} pl-10 pr-12`}
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowCurrentPassword((value) => !value)
                            }
                            aria-label={
                              showCurrentPassword
                                ? "Hide current password"
                                : "Show current password"
                            }
                            className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-teal-700"
                          >
                            {showCurrentPassword ? (
                              <EyeOff className="size-4" />
                            ) : (
                              <Eye className="size-4" />
                            )}
                          </button>
                        </div>
                      </Field>

                      <Field
                        label="New Password"
                        htmlFor="new-password"
                        icon={KeyRound}
                      >
                        <div className="relative">
                          <Input
                            id="new-password"
                            type={showNewPassword ? "text" : "password"}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={newPassword}
                            onChange={(event) =>
                              setNewPassword(event.target.value)
                            }
                            placeholder="Create a new password"
                            className={`${inputClass} pl-10 pr-12`}
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowNewPassword((value) => !value)
                            }
                            aria-label={
                              showNewPassword
                                ? "Hide new password"
                                : "Show new password"
                            }
                            className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-teal-700"
                          >
                            {showNewPassword ? (
                              <EyeOff className="size-4" />
                            ) : (
                              <Eye className="size-4" />
                            )}
                          </button>
                        </div>
                      </Field>

                      {/* Password Strength */}

                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-xs font-semibold text-slate-700">
                            Password strength
                          </p>

                          <p className="text-xs font-semibold text-teal-700">
                            {newPassword.length === 0
                              ? "Not started"
                              : passwordStrength <= 1
                                ? "Weak"
                                : passwordStrength <= 2
                                  ? "Fair"
                                  : passwordStrength === 3
                                    ? "Good"
                                    : "Strong"}
                          </p>
                        </div>

                        <div className="mt-3 grid grid-cols-4 gap-1.5">
                          {[1, 2, 3, 4].map((level) => (
                            <span
                              key={level}
                              className={`h-1.5 rounded-full transition-colors ${
                                level > passwordStrength
                                  ? "bg-slate-200"
                                  : passwordStrength <= 1
                                    ? "bg-rose-400"
                                    : passwordStrength <= 2
                                      ? "bg-amber-400"
                                      : "bg-emerald-500"
                              }`}
                            />
                          ))}
                        </div>

                        <p className="mt-3 text-[11px] leading-5 text-slate-500">
                          Use at least 6 characters. Combining uppercase,
                          lowercase, numbers and symbols improves password
                          strength.
                        </p>
                      </div>
                    </div>

                    <div className="mt-7 flex justify-end border-t border-slate-100 pt-5">
                      <SubmitButton
                        loading={changingPassword}
                        icon={LockKeyhole}
                        label="Update Password"
                        loadingLabel="Updating..."
                      />
                    </div>
                  </motion.form>

                  {/* Security Information */}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <InfoCard
                      icon={ShieldCheck}
                      title="Account Protection"
                      description="Keep your password private and never share your administrator credentials with anyone."
                    />

                    <InfoCard
                      icon={Fingerprint}
                      title="Secure Authentication"
                      description="Your account authentication is handled through the CareSync authentication system."
                    />
                  </div>
                </div>
              </TabsContent>

              {/* NOTIFICATIONS TAB */}

              <TabsContent value="notifications" className="mt-0">
                <motion.section
                  {...fadeUp}
                  className={`${cardClass} overflow-hidden`}
                >
                  <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_200px] lg:items-center">
                    <div>
                      <div className="flex size-11 items-center justify-center rounded-xl bg-[#F0F8F7] text-teal-700">
                        <Bell className="size-5" />
                      </div>

                      <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.15em] text-teal-700">
                        Account Preferences
                      </p>

                      <h2 className="mt-2 text-xl font-bold tracking-tight text-[#16303F]">
                        Notification Preferences
                      </h2>

                      <p className="mt-3 max-w-lg text-sm leading-7 text-slate-500">
                        Notification preferences are not connected to the
                        CareSync backend yet. This section will become
                        available when notification settings are implemented.
                      </p>

                      <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-700">
                        <span className="size-1.5 rounded-full bg-amber-500" />
                        Not available yet
                      </div>
                    </div>

                    <div className="relative mx-auto flex size-44 items-center justify-center">
                      <div className="absolute inset-0 rounded-full border border-dashed border-teal-200" />

                      <div className="absolute inset-5 rounded-full bg-[#F0F8F7]" />

                      <motion.div
                        animate={{ y: [0, -6, 0] }}
                        transition={{
                          duration: 3,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="relative flex size-20 items-center justify-center rounded-2xl bg-[#193F5B] text-white shadow-lg"
                      >
                        <Bell className="size-8" />
                      </motion.div>

                      <span className="absolute right-5 top-6 flex size-8 items-center justify-center rounded-full border-4 border-white bg-amber-100 text-amber-600">
                        <Sparkles className="size-3.5" />
                      </span>

                      <span className="absolute bottom-6 left-5 flex size-7 items-center justify-center rounded-full border-4 border-white bg-emerald-100 text-emerald-600">
                        <Check className="size-3" />
                      </span>
                    </div>
                  </div>
                </motion.section>
              </TabsContent>
            </Tabs>
          </main>
        </div>

        {/* Footer */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-5">
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck className="size-4 text-teal-700" />
            Your account information is protected.
          </div>

          <span className="text-[11px] font-medium text-slate-400">
            CareSync · Account Settings
          </span>
        </div>
      </div>
    </MotionConfig>
  );
}

/* -------------------------------------------------------
   Reusable Components
------------------------------------------------------- */

function SectionTitle({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-slate-100 pb-5">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F8F7] text-teal-700 ring-1 ring-teal-700/5">
        <Icon className="size-5" />
      </div>

      <div className="min-w-0">
        <h2 className="text-[15px] font-bold tracking-tight text-[#16303F]">
          {title}
        </h2>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  icon: Icon,
  children,
}: {
  label: string;
  htmlFor: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={htmlFor}
        className="mb-2 block text-[13px] font-semibold text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-teal-700" />
        {children}
      </div>
    </div>
  );
}

function SubmitButton({
  loading,
  disabled = false,
  icon: Icon,
  label,
  loadingLabel,
}: {
  loading: boolean;
  disabled?: boolean;
  icon: LucideIcon;
  label: string;
  loadingLabel: string;
}) {
  return (
    <motion.button
      type="submit"
      whileTap={{ scale: 0.97 }}
      disabled={loading || disabled}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#193F5B] px-5 text-xs font-bold text-white transition-all duration-200 hover:bg-[#378A88] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-teal-600/20 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? (
        <LoaderCircle className="size-4 animate-spin" />
      ) : (
        <Icon className="size-4" />
      )}

      {loading ? loadingLabel : label}

      {!loading && <ArrowRight className="size-3.5" />}
    </motion.button>
  );
}

function InfoCard({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <motion.div
      {...fadeUp}
      className={`${cardClass} p-5`}
    >
      <div className="flex size-10 items-center justify-center rounded-xl bg-[#F0F8F7] text-teal-700">
        <Icon className="size-5" />
      </div>

      <h3 className="mt-4 text-sm font-bold text-[#16303F]">
        {title}
      </h3>

      <p className="mt-2 text-xs leading-6 text-slate-500">
        {description}
      </p>
    </motion.div>
  );
}

/* -------------------------------------------------------
   Loading Skeleton
------------------------------------------------------- */

function ProfileSkeleton() {
  return (
    <div className="space-y-6 pb-8" aria-busy="true">
      <div className="space-y-3">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
        <div className="space-y-5">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <Skeleton className="h-24 w-full rounded-none" />

            <div className="space-y-3 p-5">
              <Skeleton className="-mt-12 size-24 rounded-2xl" />
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="mt-5 h-2 w-full" />
            </div>
          </div>

          <Skeleton className="h-52 w-full rounded-2xl" />
          <Skeleton className="h-44 w-full rounded-2xl" />
        </div>

        <div className="space-y-5">
          <Skeleton className="h-14 w-full rounded-xl" />
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
            <Skeleton className="h-12 w-full" />

            <div className="grid gap-5 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ))}
            </div>

            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Profile Unavailable
------------------------------------------------------- */

function ProfileUnavailable() {
  return (
    <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-[#F0F8F7] text-teal-700">
        <CircleUserRound className="size-8" />
      </div>

      <h2 className="mt-5 text-lg font-bold text-[#16303F]">
        Unable to load profile
      </h2>

      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
        Please sign in again to access your administrator account settings.
      </p>
    </div>
  );
}
