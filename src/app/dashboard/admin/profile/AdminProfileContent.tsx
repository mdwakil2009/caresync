"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, MotionConfig } from "framer-motion";
import {
  Bell,
  Camera,
  Check,
  CircleUserRound,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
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

const inputClass =
  "h-12 rounded-xl border-line bg-surface/60 px-4 text-sm text-ink shadow-none transition-all placeholder:text-ink-muted/70 hover:border-brand/40 focus-visible:border-brand focus-visible:bg-white focus-visible:ring-[3px] focus-visible:ring-brand/20";

const cardClass =
  "rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] sm:p-6";

const tabs = [
  { value: "profile", label: "Profile", icon: UserRound },
  { value: "security", label: "Security", icon: LockKeyhole },
  { value: "notifications", label: "Notifications", icon: Bell },
];

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4 },
};

export default function AdminProfileContent() {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [activeTab, setActiveTab] = useState("profile");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [syncedUser, setSyncedUser] = useState(user);

  // Keep the form in step with the session user loaded by BetterAuth without
  // an extra effect render pass.
  if (user && user !== syncedUser) {
    setSyncedUser(user);
    setName(user.name ?? "");
    setPhone(user.phone ?? "");
    setBio(user.bio ?? "");
    setImage(user.image ?? "");
  }

  const resetForm = () => {
    setName(user?.name ?? "");
    setPhone(user?.phone ?? "");
    setBio(user?.bio ?? "");
    setImage(user?.image ?? "");
  };

  const handleProfileUpdate = async (
    event: React.FormEvent<HTMLFormElement>,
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
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (newPassword.length < 6) {
      notify.error("Password must contain at least 6 characters.");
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
      notify.success("Password changed successfully.");
    } catch (error) {
      notify.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(user?.id ?? "");
      notify.success("Account ID copied.");
    } catch {
      notify.error("Unable to copy.");
    }
  };

  if (isPending) {
    return (
      <div className="space-y-5 pb-8" aria-busy="true">
        <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_1px_2px_rgba(22,48,63,0.04),0_18px_40px_-28px_rgba(25,63,91,0.4)]">
          <div className="cs-profile-cover h-28 sm:h-32" />
          <div className="flex items-end gap-4 px-5 pb-5 sm:px-7">
            <Skeleton className="-mt-12 size-24 shrink-0 rounded-3xl border-4 border-white sm:-mt-14 sm:size-28" />
            <div className="min-w-0 flex-1 space-y-2.5 pb-1">
              <Skeleton className="h-5 w-44 max-w-full rounded-lg" />
              <Skeleton className="h-4 w-60 max-w-full rounded-lg" />
            </div>
          </div>
          <div className="border-t border-line/70 px-4 py-2.5 sm:px-5">
            <Skeleton className="h-9 w-72 max-w-full rounded-xl" />
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-3">
          <div className="cs-card space-y-4 p-5 sm:p-6 xl:col-span-2">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-40 rounded-lg" />
                <Skeleton className="h-3 w-56 max-w-full rounded-lg" />
              </div>
            </div>
            <div className="grid gap-4 pt-2 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <Skeleton className="h-3.5 w-24 rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-xl" />
                </div>
              ))}
              <div className="space-y-2 sm:col-span-2">
                <Skeleton className="h-3.5 w-16 rounded-lg" />
                <Skeleton className="h-28 w-full rounded-xl" />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="cs-card space-y-3 p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 shrink-0 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32 rounded-lg" />
                    <Skeleton className="h-3 w-40 max-w-full rounded-lg" />
                  </div>
                </div>
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-2xl border border-line bg-white p-8 text-center shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)]">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand ring-1 ring-brand/10">
          <CircleUserRound className="size-7" />
        </span>
        <p className="mt-4 text-[15px] font-semibold tracking-tight text-ink">
          Unable to load profile
        </p>
        <p className="mt-1.5 text-sm text-ink-muted">
          Please sign in again to access your account settings.
        </p>
      </div>
    );
  }

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const checklist = [
    { label: "Full name", done: Boolean(name.trim()) },
    { label: "Profile picture", done: Boolean(image.trim()) },
    { label: "Phone number", done: Boolean(phone.trim()) },
    { label: "Short bio", done: Boolean(bio.trim()) },
  ];
  const completion =
    (checklist.filter((entry) => entry.done).length / checklist.length) * 100;

  const isDirty =
    name !== (user.name ?? "") ||
    phone !== (user.phone ?? "") ||
    bio !== (user.bio ?? "") ||
    image !== (user.image ?? "");

  const strength = [
    newPassword.length >= 8,
    /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword),
    /\d/.test(newPassword),
    /[^A-Za-z0-9]/.test(newPassword),
  ].filter(Boolean).length;

  const avatar = image ? (
    <Image
      src={image}
      alt={name}
      width={112}
      height={112}
      unoptimized
      className="size-full object-cover"
    />
  ) : (
    initials || <UserRound className="size-8" />
  );

  return (
    <MotionConfig reducedMotion="user">
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(String(value))}
        className="flex flex-col gap-5 pb-8"
      >
        {/* Cover and identity */}
        <motion.div
          {...fadeUp}
          className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_1px_2px_rgba(22,48,63,0.04),0_18px_40px_-28px_rgba(25,63,91,0.4)]"
        >
          <div className="cs-profile-cover relative h-28 overflow-hidden sm:h-32">
            <div
              className="absolute -top-16 -right-8 size-56 rounded-full border border-brand/10"
              aria-hidden="true"
            />
            <div
              className="absolute -top-8 -right-2 size-40 rounded-full border border-brand/10"
              aria-hidden="true"
            />
            <motion.div
              aria-hidden
              animate={{ x: [0, 60, 0] }}
              transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-20 right-1/4 size-52 rounded-full bg-brand-accent/20 blur-3xl"
            />
          </div>

          <div className="relative flex flex-col gap-3 px-5 pb-5 sm:flex-row sm:items-end sm:px-7">
            <motion.div
              whileHover={{ rotate: -3, scale: 1.05 }}
              className="-mt-12 flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-4 border-white bg-gradient-to-br from-ink to-brand text-2xl font-bold text-white shadow-[0_18px_36px_-18px_rgba(25,63,91,0.6)] sm:-mt-14 sm:size-28"
            >
              {avatar}
            </motion.div>

            <div className="min-w-0 flex-1 sm:pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  {user.name || "Admin"}
                </h1>
                <DashboardStatusBadge tone="violet" icon={ShieldCheck}>
                  Administrator
                </DashboardStatusBadge>
              </div>
              <p className="mt-1.5 break-all text-sm text-ink-muted">
                {user.email}
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-t border-line/70 px-4 py-2.5 sm:px-5">
            <TabsList className="w-full justify-start overflow-x-auto sm:w-fit">
              {tabs.map(({ value, label, icon: Icon }) => (
                <TabsTrigger key={value} value={value} className="gap-2">
                  <Icon className="size-4" />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </motion.div>

        {/* Profile */}
        <TabsContent value="profile" className="mt-0">
          <motion.div {...fadeUp} className="grid gap-4 xl:grid-cols-3">
            <form
              onSubmit={handleProfileUpdate}
              className={`${cardClass} xl:col-span-2`}
            >
              <SectionTitle
                icon={UserRound}
                title="Personal Information"
                text="Update your profile details and public information."
              />

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Full Name" htmlFor="name" icon={UserRound}>
                  <Input
                    id="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your full name"
                    className={`${inputClass} pl-10`}
                  />
                </Field>

                <Field label="Phone Number" htmlFor="phone" icon={Phone}>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="+880 1XXXXXXXXX"
                    className={`${inputClass} pl-10`}
                  />
                </Field>

                <div className="sm:col-span-2">
                  <Field label="Email Address" htmlFor="email" icon={Mail}>
                    <Input
                      id="email"
                      value={user.email}
                      readOnly
                      className={`${inputClass} cursor-not-allowed border-line bg-surface pl-10 text-ink-muted focus-visible:bg-surface`}
                    />
                  </Field>
                  <p className="mt-1.5 text-xs text-ink-muted">
                    Email is managed by your authentication account.
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <Field label="Profile Picture URL" htmlFor="image" icon={Camera}>
                    <Input
                      id="image"
                      type="url"
                      value={image}
                      onChange={(event) => setImage(event.target.value)}
                      placeholder="https://example.com/profile.jpg"
                      className={`${inputClass} pl-10`}
                    />
                  </Field>
                </div>

                <div className="sm:col-span-2">
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <label
                      htmlFor="bio"
                      className="text-[13px] font-semibold text-ink"
                    >
                      Bio
                    </label>
                    <span className="text-xs text-ink-muted tabular-nums">
                      {bio.length} characters
                    </span>
                  </div>
                  <Textarea
                    id="bio"
                    rows={4}
                    value={bio}
                    onChange={(event) => setBio(event.target.value)}
                    placeholder="Write a short introduction about yourself..."
                    className="min-h-28 resize-y rounded-xl border-line bg-surface/60 px-4 py-3 text-sm leading-6 text-ink shadow-none transition-all placeholder:text-ink-muted/70 hover:border-brand/40 focus-visible:border-brand focus-visible:bg-white focus-visible:ring-[3px] focus-visible:ring-brand/20"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-5">
                <p
                  className={`text-xs ${isDirty ? "text-amber-700" : "text-ink-muted"}`}
                >
                  {isDirty ? "You have unsaved changes" : "No changes to save"}
                </p>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetForm}
                    disabled={!isDirty || saving}
                    className="h-11 gap-2 px-4"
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
            </form>

            <div className="space-y-4">
              {/* Completion ring */}
              <div className={cardClass}>
                <div className="flex items-center gap-4">
                  <div className="relative size-20 shrink-0">
                    <svg viewBox="0 0 36 36" className="size-full -rotate-90">
                      <circle
                        cx="18"
                        cy="18"
                        r="15.5"
                        fill="none"
                        strokeWidth="3"
                        className="stroke-line/70"
                      />
                      <motion.circle
                        cx="18"
                        cy="18"
                        r="15.5"
                        fill="none"
                        strokeWidth="3"
                        strokeLinecap="round"
                        className="stroke-brand"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: completion / 100 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-ink tabular-nums">
                      {completion}%
                    </span>
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-ink">
                      Profile Strength
                    </h2>
                    <p className="mt-1 text-xs text-ink-muted">
                      Complete your details to reach 100%.
                    </p>
                  </div>
                </div>

                <ul className="mt-4 space-y-2">
                  {checklist.map(({ label, done }) => (
                    <li
                      key={label}
                      className={`flex items-center gap-2 text-xs ${done ? "text-ink" : "text-ink-muted"}`}
                    >
                      <span
                        className={`flex size-4 items-center justify-center rounded-full ${done ? "bg-brand text-white" : "border border-line bg-white"}`}
                      >
                        {done && <Check className="size-3" />}
                      </span>
                      {label}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Account */}
              <div className={cardClass}>
                <SectionTitle
                  icon={ShieldCheck}
                  title="Account"
                  text="Administrator access"
                />
                <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                  Account ID
                </p>
                <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-line bg-surface/60 p-1.5 pl-3">
                  <code className="min-w-0 flex-1 truncate text-xs text-ink-soft">
                    {user.id}
                  </code>
                  <button
                    type="button"
                    onClick={copyId}
                    aria-label="Copy account ID"
                    className="rounded-lg p-2 text-ink-soft transition hover:bg-white hover:text-ink hover:shadow-sm"
                  >
                    <Copy className="size-4" />
                  </button>
                </div>
                <p className="mt-3 text-xs leading-5 text-ink-soft">
                  Your administrator permissions are managed securely by
                  CareSync.
                </p>
              </div>
            </div>
          </motion.div>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security" className="mt-0">
          <motion.form
            {...fadeUp}
            onSubmit={handlePasswordChange}
            className={`${cardClass} max-w-xl`}
          >
            <SectionTitle
              icon={KeyRound}
              title="Change Password"
              text="Keep your administrator account secure."
            />

            <div className="mt-5 space-y-4">
              <Field label="Current Password" htmlFor="current" icon={LockKeyhole}>
                <Input
                  id="current"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  placeholder="Enter current password"
                  className={`${inputClass} pl-10`}
                />
              </Field>

              <Field label="New Password" htmlFor="new" icon={KeyRound}>
                <Input
                  id="new"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="Enter new password"
                  className={`${inputClass} pl-10`}
                />
              </Field>

              <div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      className={`h-1.5 rounded-full transition-colors ${
                        level > strength
                          ? "bg-line/70"
                          : strength <= 1
                            ? "bg-rose-400"
                            : strength <= 2
                              ? "bg-amber-400"
                              : "bg-emerald-500"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs leading-5 text-ink-muted">
                  Use at least 6 characters. Mix letters, numbers and symbols for
                  a stronger password.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="inline-flex items-center gap-2 text-[13px] font-medium text-ink-soft transition hover:text-ink"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
                {showPassword ? "Hide passwords" : "Show passwords"}
              </button>
            </div>

            <div className="mt-5 flex justify-end border-t border-line/70 pt-5">
              <SubmitButton
                loading={changingPassword}
                icon={LockKeyhole}
                label="Update Password"
                loadingLabel="Updating..."
              />
            </div>
          </motion.form>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications" className="mt-0">
          <motion.div {...fadeUp} className={`${cardClass} py-10 text-center`}>
            <motion.div
              animate={{ rotate: [0, -8, 6, -4, 0] }}
              transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 3 }}
              className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand ring-1 ring-brand/10"
            >
              <Bell className="size-6" />
            </motion.div>
            <h2 className="mt-4 text-[15px] font-semibold tracking-tight text-ink">
              Notification Preferences
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-soft">
              Notification preferences will be available when the notification
              settings are connected to the CareSync backend.
            </p>
          </motion.div>
        </TabsContent>
      </Tabs>
    </MotionConfig>
  );
}

function SectionTitle({
  icon: Icon,
  title,
  text,
}: {
  icon: React.ElementType;
  title: string;
  text: string;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-line/70 pb-4">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/10">
        <Icon className="size-5" />
      </div>
      <div>
        <h2 className="text-[15px] font-semibold tracking-tight text-ink">
          {title}
        </h2>
        <p className="mt-0.5 text-xs text-ink-muted">{text}</p>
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
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-[13px] font-semibold text-ink"
      >
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-brand" />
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
  icon: React.ElementType;
  label: string;
  loadingLabel: string;
}) {
  return (
    <motion.button
      type="submit"
      whileTap={{ scale: 0.97 }}
      disabled={loading || disabled}
      className="inline-flex h-11 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(25,63,91,0.75)] transition-all duration-200 hover:bg-brand focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-brand/30 disabled:cursor-not-allowed disabled:opacity-55"
    >
      {loading ? (
        <LoaderCircle className="size-4 animate-spin" />
      ) : (
        <Icon className="size-4" />
      )}
      {loading ? loadingLabel : label}
    </motion.button>
  );
}
