"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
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
  "h-12 rounded-xl border-line bg-surface/60 px-4 text-sm text-ink shadow-none transition-all placeholder:text-ink-muted/70 hover:border-brand/40 focus-visible:border-brand focus-visible:bg-white focus-visible:ring-[3px] focus-visible:ring-brand/20";

const labelClass =
  "flex items-center gap-2 text-[13px] font-semibold text-ink";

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
    event: React.ChangeEvent<HTMLInputElement>,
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
      notify.success("Photo uploaded! Save changes to update your profile.");
    } catch {
      notify.error("Image upload failed. Please try again.");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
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
    <div className="space-y-6">
      {/* Profile Overview */}
      <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_1px_2px_rgba(22,48,63,0.04),0_18px_40px_-28px_rgba(25,63,91,0.4)]">
        <div className="cs-profile-cover relative h-28 overflow-hidden sm:h-32">
          <div
            className="absolute -top-16 -right-8 size-56 rounded-full border border-brand/10"
            aria-hidden="true"
          />
          <div
            className="absolute -top-8 -right-2 size-40 rounded-full border border-brand/10"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-20 -left-10 size-48 rounded-full bg-brand-accent/10 blur-2xl"
            aria-hidden="true"
          />

          <div className="absolute top-5 left-5 flex items-center gap-2 text-[10.5px] font-bold tracking-[0.16em] text-ink-soft sm:left-7">
            <ShieldCheck className="size-4" />
            CARESYNC / PATIENT PROFILE
          </div>
        </div>

        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end">
            <div className="relative size-24 shrink-0 sm:size-28">
              <div className="flex size-full items-center justify-center overflow-hidden rounded-3xl border-4 border-white bg-gradient-to-br from-ink to-brand text-2xl font-bold text-white shadow-[0_18px_36px_-18px_rgba(25,63,91,0.6)]">
                {profileImage ? (
                  <Image
                    src={profileImage}
                    alt={name || "Patient"}
                    width={112}
                    height={112}
                    unoptimized
                    className="size-full object-cover"
                  />
                ) : (
                  initials || <UserRound className="size-9" />
                )}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || isSaving}
                aria-label="Upload profile photo"
                className="absolute -right-2 -bottom-2 flex size-9 items-center justify-center rounded-xl border-2 border-white bg-brand text-white shadow-md transition hover:bg-brand-dark disabled:opacity-60"
              >
                {isUploading ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <Camera className="size-4" />
                )}
              </button>
            </div>

            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  {name || "Your Profile"}
                </h2>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/70 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="size-3.5" />
                  Patient Account
                </span>
              </div>

              <p className="mt-1.5 text-sm break-all text-ink-muted">
                {user.email}
              </p>

              <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-ink-soft">
                Keep your personal information up to date for a better CareSync
                experience.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />

              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading || isSaving}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand transition hover:text-ink disabled:opacity-50"
                >
                  <ImagePlus className="size-3.5" />
                  {isUploading ? "Uploading photo..." : "Change profile photo"}
                </button>

                <span className="text-[11px] text-ink-muted">
                  JPG, PNG or other image formats. Maximum 5MB.
                </span>
              </div>
            </div>

            <div className="hidden shrink-0 items-center gap-2 self-start rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs font-semibold text-brand sm:flex sm:self-end">
              <ShieldCheck className="size-4" />
              Secure Profile
            </div>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] sm:p-7"
      >
        <div className="flex flex-col gap-2 border-b border-line/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-ink">
              Personal Information
            </h3>
            <p className="mt-1 text-[13px] text-ink-soft">
              Update the details associated with your account.
            </p>
          </div>

          <span className="text-xs font-medium text-ink-muted">
            Required fields are marked with *
          </span>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {/* Full Name */}
          <div className="space-y-2.5">
            <label htmlFor="profile-name" className={labelClass}>
              <UserRound className="size-4 text-brand" />
              Full Name <span className="text-red-500">*</span>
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
          <div className="space-y-2.5">
            <label htmlFor="profile-email" className={labelClass}>
              <Mail className="size-4 text-brand" />
              Email Address
            </label>

            <Input
              id="profile-email"
              type="email"
              value={user.email}
              disabled
              className="h-12 rounded-xl border-line bg-surface px-4 text-sm text-ink-muted shadow-none disabled:cursor-not-allowed disabled:opacity-100"
            />

            <p className="text-xs text-ink-muted">
              Your registered email address cannot be changed here.
            </p>
          </div>

          {/* Phone */}
          <div className="space-y-2.5 sm:col-span-2">
            <label htmlFor="profile-phone" className={labelClass}>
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

        {/* Bio */}
        <div className="mt-6 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="profile-bio" className={labelClass}>
              <FileText className="size-4 text-brand" />
              About Me
            </label>

            <span className="text-xs font-medium text-ink-muted tabular-nums">
              {bio.length}/500
            </span>
          </div>

          <Textarea
            id="profile-bio"
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            placeholder="Tell us a little about yourself..."
            rows={5}
            maxLength={500}
            className="min-h-32 resize-y rounded-xl border-line bg-surface/60 px-4 py-3 text-sm leading-6 text-ink shadow-none transition-all placeholder:text-ink-muted/70 hover:border-brand/40 focus-visible:border-brand focus-visible:bg-white focus-visible:ring-[3px] focus-visible:ring-brand/20"
          />

          <p className="text-xs text-ink-muted">
            Share a short introduction to personalize your CareSync experience.
          </p>
        </div>

        {/* Actions */}
        <div className="mt-7 flex flex-col-reverse gap-4 border-t border-line/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-xs leading-relaxed text-ink-muted">
            <ShieldCheck className="size-4 shrink-0 text-brand" />
            Your information is securely stored with your account.
          </p>

          <Button
            type="submit"
            disabled={isSaving || isUploading}
            className="h-11 rounded-xl px-6 font-semibold"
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
                <ArrowUpRight className="size-4" />
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Security Note */}
      <div className="flex gap-3.5 rounded-2xl border border-line bg-gradient-to-r from-brand-soft to-white p-4 sm:p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand shadow-sm ring-1 ring-brand/10">
          <ShieldCheck className="size-5" />
        </span>

        <div>
          <h4 className="text-sm font-semibold text-ink">
            Your privacy matters
          </h4>
          <p className="mt-1 text-xs leading-5 text-ink-soft">
            CareSync protects your account information. Your profile details
            are only updated when you save your changes.
          </p>
        </div>
      </div>
    </div>
  );
}
