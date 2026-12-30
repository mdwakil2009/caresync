
"use client";

import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  FileText,
  ImagePlus,
  LoaderCircle,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { notify } from "@/lib/toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  updateMyProfile,
  uploadProfileImage,
} from "@/lib/actions/dashboard/profile.action";

type PatientProfileFormProps = {
  user: {
    name: string;
    email: string;
    phone?: string;
    bio?: string;
    image?: string;
  };
};

const inputClass =
  "h-12 w-full rounded-xl border border-line bg-surface/40 px-4 text-sm text-ink shadow-none transition-colors placeholder:text-ink-muted/70 hover:border-brand/40 focus-visible:border-brand focus-visible:bg-white focus-visible:ring-[3px] focus-visible:ring-brand/15 disabled:cursor-not-allowed disabled:bg-surface disabled:opacity-70";

const textareaClass =
  "min-h-36 w-full resize-y rounded-xl border border-line bg-surface/40 px-4 py-3 text-sm leading-6 text-ink shadow-none transition-colors placeholder:text-ink-muted/70 hover:border-brand/40 focus-visible:border-brand focus-visible:bg-white focus-visible:ring-[3px] focus-visible:ring-brand/15";

function ProfileCard({
  name,
  email,
  image,
  initials,
  isUploading,
  isSaving,
  onUpload,
}: {
  name: string;
  email: string;
  image: string;
  initials: string;
  isUploading: boolean;
  isSaving: boolean;
  onUpload: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="relative h-24 overflow-hidden bg-[#193F5B]">
        <div className="absolute -right-8 -top-20 size-52 rounded-full border border-white/10" />
        <div className="absolute -right-1 -top-12 size-36 rounded-full border border-white/10" />
        <div className="absolute -bottom-16 left-8 size-32 rounded-full bg-[#378A88]/30 blur-2xl" />

        <div className="absolute left-5 top-5 flex items-center gap-2 text-[10px] font-bold tracking-[0.18em] text-white/75">
          <ShieldCheck className="size-3.5" />
          CARESYNC
        </div>
      </div>

      <div className="px-5 pb-5">
        <div className="-mt-11 flex items-end justify-between gap-3">
          <div className="relative size-[88px] shrink-0">
            <div className="flex size-full items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-brand text-2xl font-bold text-white">
              {image ? (
                <Image
                  src={image}
                  alt={name || "Patient"}
                  width={88}
                  height={88}
                  unoptimized
                  className="size-full object-cover"
                />
              ) : (
                initials || <UserRound className="size-9" />
              )}
            </div>

            <button
              type="button"
              onClick={onUpload}
              disabled={isUploading || isSaving}
              aria-label="Change profile photo"
              className="absolute -bottom-1.5 -right-1.5 flex size-8 items-center justify-center rounded-lg border-2 border-white bg-brand text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
            >
              {isUploading ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Camera className="size-4" />
              )}
            </button>
          </div>

          <span className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[10px] font-bold text-emerald-700">
            <CheckCircle2 className="size-3.5" />
            Patient Account
          </span>
        </div>

        <div className="mt-4">
          <h2 className="break-words text-lg font-bold tracking-tight text-ink">
            {name || "Your Profile"}
          </h2>

          <p className="mt-1 break-all text-xs text-ink-muted">{email}</p>

          <p className="mt-3 text-xs leading-5 text-ink-muted">
            Keep your personal information updated for a smoother CareSync
            experience.
          </p>
        </div>

        <div className="mt-5 border-t border-line pt-4">
          <button
            type="button"
            onClick={onUpload}
            disabled={isUploading || isSaving}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-brand/40 hover:bg-brand-soft hover:text-brand disabled:opacity-50"
          >
            <ImagePlus className="size-4" />
            {isUploading ? "Uploading photo..." : "Change profile photo"}
          </button>

          <p className="mt-2 text-center text-[10px] text-ink-muted">
            JPG, PNG or other image formats · Maximum 5MB
          </p>
        </div>
      </div>
    </div>
  );
}

function CompletionCard({
  name,
  image,
  phone,
  bio,
}: {
  name: string;
  image: string;
  phone: string;
  bio: string;
}) {
  const items = [
    { label: "Full name", complete: Boolean(name.trim()) },
    { label: "Profile photo", complete: Boolean(image) },
    { label: "Email address", complete: true },
    { label: "Phone number", complete: Boolean(phone.trim()) },
    { label: "About me", complete: Boolean(bio.trim()) },
  ];

  const completed = items.filter((item) => item.complete).length;
  const percentage = Math.round((completed / items.length) * 100);

  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-ink">Profile completion</p>
          <p className="mt-1 text-xs text-ink-muted">
            Complete your personal details.
          </p>
        </div>

        <span className="text-lg font-bold tabular-nums text-brand">
          {percentage}%
        </span>
      </div>

      <div
        className="mt-4 h-2 overflow-hidden rounded-full bg-surface"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Profile completion"
      >
        <div
          className="h-full rounded-full bg-brand transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="mt-5 space-y-3">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between gap-3"
          >
            <span
              className={`text-xs ${
                item.complete ? "text-ink" : "text-ink-muted"
              }`}
            >
              {item.label}
            </span>

            {item.complete ? (
              <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
            ) : (
              <span className="size-4 shrink-0 rounded-full border border-line" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PatientProfileForm({
  user,
}: PatientProfileFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user.name || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [bio, setBio] = useState(user.bio || "");
  const [profileImage, setProfileImage] = useState(user.image || "");

  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const handleImageChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      notify.error("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      notify.error("Image size must be less than 5MB.");
      event.target.value = "";
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const result = await uploadProfileImage(formData);

      if (!result.success || !result.image) {
        notify.error(result.message);
        return;
      }

      setProfileImage(result.image);

      notify.success(
        "Photo uploaded! Save changes to update your profile.",
      );
    } catch {
      notify.error("Image upload failed. Please try again.");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      notify.error("Please enter your full name.");
      return;
    }

    if (isUploading) {
      notify.error("Please wait until image upload is complete.");
      return;
    }

    setIsSaving(true);

    try {
      const result = await updateMyProfile({
        name: name.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
        image: profileImage,
      });

      if (!result.success) {
        notify.error(result.message);
        return;
      }

      notify.success("Your profile has been updated successfully.");
      router.refresh();
    } catch {
      notify.error("Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-10">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        className="hidden"
      />

      <div className="grid items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)]">
        {/* Left sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-6">
          <ProfileCard
            name={name}
            email={user.email}
            image={profileImage}
            initials={initials}
            isUploading={isUploading}
            isSaving={isSaving}
            onUpload={() => fileInputRef.current?.click()}
          />

          <CompletionCard
            name={name}
            image={profileImage}
            phone={phone}
            bio={bio}
          />

          <div className="rounded-2xl border border-brand/15 bg-brand-soft/60 p-4">
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand">
                <ShieldCheck className="size-[18px]" />
              </div>

              <div>
                <p className="text-xs font-bold text-ink">
                  Your privacy matters
                </p>
                <p className="mt-1 text-[11px] leading-5 text-ink-muted">
                  Your personal information is associated with your CareSync
                  account.
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Right content */}
        <div className="min-w-0">
          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <section className="rounded-2xl border border-line bg-white p-5 sm:p-7">
              {/* Section heading */}
              <div className="mb-6 flex items-start gap-3.5 border-b border-line/80 pb-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <UserRound className="size-[19px]" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold tracking-tight text-ink">
                      Personal Information
                    </h3>

                    <span className="rounded-md bg-surface px-2 py-0.5 text-[10px] font-bold tracking-wider text-ink-muted">
                      01
                    </span>
                  </div>

                  <p className="mt-1 text-xs leading-5 text-ink-muted">
                    Update the personal details associated with your account.
                  </p>
                </div>
              </div>

              <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
                {/* Full name */}
                <div className="min-w-0">
                  <label
                    htmlFor="profile-name"
                    className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-ink"
                  >
                    <UserRound className="size-4 text-brand" />
                    Full Name
                    <span className="text-red-500">*</span>
                  </label>

                  <Input
                    id="profile-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Enter your full name"
                    required
                    maxLength={100}
                    className={inputClass}
                  />
                </div>

                {/* Email */}
                <div className="min-w-0">
                  <label
                    htmlFor="profile-email"
                    className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-ink"
                  >
                    <Mail className="size-4 text-brand" />
                    Email Address
                  </label>

                  <Input
                    id="profile-email"
                    type="email"
                    value={user.email}
                    disabled
                    className={inputClass}
                  />

                  <p className="mt-2 text-[11px] leading-5 text-ink-muted">
                    Your registered email address cannot be changed here.
                  </p>
                </div>

                {/* Phone */}
                <div className="min-w-0 md:col-span-2">
                  <label
                    htmlFor="profile-phone"
                    className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-ink"
                  >
                    <Phone className="size-4 text-brand" />
                    Phone Number
                  </label>

                  <Input
                    id="profile-phone"
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="Enter your phone number"
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            {/* About me */}
            <section className="rounded-2xl border border-line bg-white p-5 sm:p-7">
              <div className="mb-6 flex items-start gap-3.5 border-b border-line/80 pb-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <FileText className="size-[19px]" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold tracking-tight text-ink">
                      About Me
                    </h3>

                    <span className="rounded-md bg-surface px-2 py-0.5 text-[10px] font-bold tracking-wider text-ink-muted">
                      02
                    </span>
                  </div>

                  <p className="mt-1 text-xs leading-5 text-ink-muted">
                    Add a short introduction to personalize your profile.
                  </p>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="profile-bio"
                    className="text-[13px] font-semibold text-ink"
                  >
                    Your Introduction
                  </label>

                  <span className="text-xs tabular-nums text-ink-muted">
                    {bio.length}/500
                  </span>
                </div>

                <Textarea
                  id="profile-bio"
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  placeholder="Tell us a little about yourself..."
                  rows={6}
                  maxLength={500}
                  className={textareaClass}
                />

                <p className="mt-2 text-[11px] leading-5 text-ink-muted">
                  Share a little about yourself. This field is optional.
                </p>
              </div>
            </section>

            {/* Save actions */}
            <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Save className="size-[18px]" />
                </div>

                <div>
                  <p className="text-sm font-bold text-ink">
                    Ready to update your profile?
                  </p>

                  <p className="mt-1 text-xs leading-5 text-ink-muted">
                    Review your information before saving your changes.
                  </p>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSaving || isUploading}
                className="h-12 w-full shrink-0 rounded-xl px-6 text-sm font-semibold sm:w-auto"
              >
                {isSaving ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Saving Changes...
                  </>
                ) : (
                  <>
                    <Save className="size-4" />
                    Save Changes
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
