"use client";

import { useEffect, useState } from "react";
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
import { toast } from "sonner";

import { authClient, useSession } from "@/lib/auth-client";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

const inputClass =
  "h-10 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-brand/40 focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10";

const cardClass = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";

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

  const resetForm = () => {
    setName(user?.name ?? "");
    setPhone(user?.phone ?? "");
    setBio(user?.bio ?? "");
    setImage(user?.image ?? "");
  };

  useEffect(() => {
    if (user) resetForm();
  }, [user]);

  const handleProfileUpdate = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Name is required.");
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

      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(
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
      toast.error("Password must contain at least 6 characters.");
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
      toast.success("Password changed successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(user?.id ?? "");
      toast.success("Account ID copied.");
    } catch {
      toast.error("Unable to copy.");
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <LoaderCircle className="size-7 animate-spin text-brand" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <CircleUserRound className="mx-auto size-10 text-slate-300" />
        <p className="mt-3 font-semibold text-slate-900">
          Unable to load profile
        </p>
        <p className="mt-1 text-sm text-slate-500">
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
    // eslint-disable-next-line @next/next/no-img-element
    <img src={image} alt={name} className="size-full object-cover" />
  ) : (
    initials || <UserRound className="size-8" />
  );

  return (
    <MotionConfig reducedMotion="user">
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(String(value))}
        className="flex flex-col gap-4 pb-8"
      >
        {/* Cover and identity */}
        <motion.div
          {...fadeUp}
          className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="relative h-28 overflow-hidden bg-gradient-to-r from-brand/25 via-sky-100 to-brand/10 sm:h-32">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(15,23,42,0.12)_1px,transparent_0)] [background-size:18px_18px]" />
            <motion.div
              aria-hidden
              animate={{ x: [0, 60, 0] }}
              transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-16 right-1/4 size-52 rounded-full bg-brand/30 blur-3xl"
            />
          </div>

          <div className="relative flex flex-col gap-3 px-5 pb-4 sm:flex-row sm:items-end">
            <motion.div
              whileHover={{ rotate: -3, scale: 1.05 }}
              className="-mt-12 flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-4 border-white bg-slate-100 text-2xl font-bold text-brand shadow-lg"
            >
              {avatar}
            </motion.div>

            <div className="min-w-0 flex-1 sm:pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                  {user.name || "Admin"}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-brand/20 bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                  <ShieldCheck className="size-3.5" />
                  Administrator
                </span>
              </div>
              <p className="break-all text-sm text-slate-500">{user.email}</p>
            </div>
          </div>

          {/* Tabs with sliding highlight */}
          <div className="border-t border-slate-100 px-3 py-2">
            <TabsList className="w-full justify-start gap-1 overflow-x-auto bg-transparent p-0 sm:w-fit">
              {tabs.map(({ value, label, icon: Icon }) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  className="relative gap-2 rounded-lg border-0 bg-transparent px-3 py-1.5 text-xs text-slate-500 shadow-none after:hidden data-active:bg-transparent data-active:text-brand data-active:shadow-none data-[state=active]:bg-transparent data-[state=active]:text-brand data-[state=active]:shadow-none sm:text-sm"
                >
                  {activeTab === value && (
                    <motion.span
                      layoutId="profile-tab"
                      className="absolute inset-0 rounded-lg bg-brand/10"
                    />
                  )}
                  <Icon className="relative size-4" />
                  <span className="relative">{label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </motion.div>

        {/* Profile */}
        <TabsContent value="profile">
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
                  <input
                    id="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your full name"
                    className={`${inputClass} pl-9`}
                  />
                </Field>

                <Field label="Phone Number" htmlFor="phone" icon={Phone}>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="+880 1XXXXXXXXX"
                    className={`${inputClass} pl-9`}
                  />
                </Field>

                <div className="sm:col-span-2">
                  <Field label="Email Address" htmlFor="email" icon={Mail}>
                    <input
                      id="email"
                      value={user.email}
                      readOnly
                      className={`${inputClass} cursor-not-allowed pl-9 text-slate-500`}
                    />
                  </Field>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Email is managed by your authentication account.
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <Field label="Profile Picture URL" htmlFor="image" icon={Camera}>
                    <input
                      id="image"
                      type="url"
                      value={image}
                      onChange={(event) => setImage(event.target.value)}
                      placeholder="https://example.com/profile.jpg"
                      className={`${inputClass} pl-9`}
                    />
                  </Field>
                </div>

                <div className="sm:col-span-2">
                  <div className="mb-1.5 flex justify-between">
                    <label htmlFor="bio" className="text-xs font-medium text-slate-700">
                      Bio
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {bio.length} characters
                    </span>
                  </div>
                  <textarea
                    id="bio"
                    rows={4}
                    value={bio}
                    onChange={(event) => setBio(event.target.value)}
                    placeholder="Write a short introduction about yourself..."
                    className={`${inputClass} h-auto resize-y py-2.5`}
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <p
                  className={`text-xs ${isDirty ? "text-amber-600" : "text-slate-400"}`}
                >
                  {isDirty ? "You have unsaved changes" : "No changes to save"}
                </p>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={!isDirty || saving}
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
                  >
                    <RotateCcw className="size-4" />
                    Reset
                  </button>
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
                        className="stroke-slate-100"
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
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-slate-900">
                      {completion}%
                    </span>
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      Profile Strength
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Complete your details to reach 100%.
                    </p>
                  </div>
                </div>

                <ul className="mt-4 space-y-2">
                  {checklist.map(({ label, done }) => (
                    <li
                      key={label}
                      className={`flex items-center gap-2 text-xs ${done ? "text-slate-700" : "text-slate-400"}`}
                    >
                      <span
                        className={`flex size-4 items-center justify-center rounded-full ${done ? "bg-brand text-white" : "border border-slate-200"}`}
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
                <p className="mt-4 text-[11px] text-slate-400">Account ID</p>
                <div className="mt-1 flex items-center gap-2 rounded-xl bg-slate-50 p-2 pl-3">
                  <code className="min-w-0 flex-1 truncate text-xs text-slate-600">
                    {user.id}
                  </code>
                  <button
                    type="button"
                    onClick={copyId}
                    aria-label="Copy account ID"
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white hover:text-brand"
                  >
                    <Copy className="size-4" />
                  </button>
                </div>
                <p className="mt-3 text-xs leading-5 text-slate-500">
                  Your administrator permissions are managed securely by
                  CareSync.
                </p>
              </div>
            </div>
          </motion.div>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security">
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
                <input
                  id="current"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  placeholder="Enter current password"
                  className={`${inputClass} pl-9`}
                />
              </Field>

              <Field label="New Password" htmlFor="new" icon={KeyRound}>
                <input
                  id="new"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="Enter new password"
                  className={`${inputClass} pl-9`}
                />
              </Field>

              <div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      className={`h-1.5 rounded-full transition-colors ${
                        level > strength
                          ? "bg-slate-100"
                          : strength <= 1
                            ? "bg-rose-400"
                            : strength <= 2
                              ? "bg-amber-400"
                              : "bg-emerald-500"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Use at least 6 characters. Mix letters, numbers and symbols for
                  a stronger password.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-brand"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
                {showPassword ? "Hide passwords" : "Show passwords"}
              </button>
            </div>

            <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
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
        <TabsContent value="notifications">
          <motion.div {...fadeUp} className={`${cardClass} py-10 text-center`}>
            <motion.div
              animate={{ rotate: [0, -12, 10, -6, 0] }}
              transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2 }}
              className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand"
            >
              <Bell className="size-6" />
            </motion.div>
            <h2 className="mt-4 font-semibold text-slate-900">
              Notification Preferences
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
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
    <div className="flex items-center gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
        <Icon className="size-5" />
      </div>
      <div>
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        <p className="mt-0.5 text-xs text-slate-500">{text}</p>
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
        className="mb-1.5 block text-xs font-medium text-slate-700"
      >
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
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
      className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-medium text-white shadow-md shadow-brand/25 transition-colors hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-50"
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
