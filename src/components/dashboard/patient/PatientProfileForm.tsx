
"use client";

import { useRef, useState } from "react";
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
import { toast } from "sonner";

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
      toast.error("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB.");
      event.target.value = "";
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const result = await uploadProfileImage(formData);

      if (!result.success || !result.image) {
        toast.error(result.message);
        return;
      }

      setProfileImage(result.image);
      toast.success("Photo uploaded! Save changes to update your profile.");
    } catch {
      toast.error("Image upload failed. Please try again.");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    if (isUploading) {
      toast.error("Please wait until image upload is complete.");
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
        toast.error(result.message);
        return;
      }

      toast.success("Your profile has been updated successfully.");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Profile Overview */}
      <div className="relative overflow-hidden rounded-2xl border border-[#DCEAE5] bg-gradient-to-br from-[#F0F8F5] via-white to-[#F4F8FA] p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-16 size-52 rounded-full bg-[#0D6046]/5 blur-2xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative size-20 shrink-0">
            <div className="flex size-20 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-[#0D6046] text-2xl font-bold text-white shadow-md">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={name || "Patient"}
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
              className="absolute -bottom-2 -right-2 flex size-8 items-center justify-center rounded-full border-2 border-white bg-[#0D6046] text-white shadow-md transition hover:bg-[#094B36] disabled:opacity-60"
            >
              {isUploading ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Camera className="size-4" />
              )}
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight text-[#193F5B] sm:text-2xl">
                {name || "Your Profile"}
              </h2>

              <span className="inline-flex items-center gap-1 rounded-full border border-[#CDE7DA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0D6046]">
                <CheckCircle2 className="size-3.5" />
                Patient Account
              </span>
            </div>

            <p className="break-all text-sm text-slate-500">{user.email}</p>

            <p className="mt-2 text-sm text-slate-600">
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

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || isSaving}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D6046] transition hover:text-[#378A88] disabled:opacity-50"
            >
              <ImagePlus className="size-3.5" />
              {isUploading ? "Uploading photo..." : "Change profile photo"}
            </button>

            <p className="mt-1 text-xs text-slate-400">
              JPG, PNG or other image formats. Maximum 5MB.
            </p>
          </div>

          <div className="hidden shrink-0 items-center gap-2 self-start rounded-xl border border-[#DCEAE5] bg-white/80 px-3 py-2 text-xs font-medium text-[#0D6046] sm:flex">
            <ShieldCheck className="size-4" />
            Secure Profile
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-col gap-2 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-[#193F5B]">
              Personal Information
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Update the details associated with your account.
            </p>
          </div>

          <span className="text-xs font-medium text-slate-400">
            Required fields are marked with *
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* Full Name */}
          <div className="space-y-2.5">
            <label
              htmlFor="profile-name"
              className="flex items-center gap-2 text-sm font-semibold text-[#193F5B]"
            >
              <UserRound className="size-4 text-[#378A88]" />
              Full Name <span className="text-red-500">*</span>
            </label>

            <Input
              id="profile-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter your full name"
              required
              maxLength={100}
              className="h-12 rounded-xl border-slate-200 bg-slate-50/60 px-4 shadow-none transition focus-visible:border-[#378A88] focus-visible:ring-[#378A88]/20"
            />
          </div>

          {/* Email */}
          <div className="space-y-2.5">
            <label
              htmlFor="profile-email"
              className="flex items-center gap-2 text-sm font-semibold text-[#193F5B]"
            >
              <Mail className="size-4 text-[#378A88]" />
              Email Address
            </label>

            <Input
              id="profile-email"
              type="email"
              value={user.email}
              disabled
              className="h-12 rounded-xl border-slate-200 bg-slate-100 px-4 text-slate-500 shadow-none disabled:cursor-not-allowed disabled:opacity-100"
            />

            <p className="text-xs text-slate-400">
              Your registered email address cannot be changed here.
            </p>
          </div>

          {/* Phone */}
          <div className="space-y-2.5 sm:col-span-2">
            <label
              htmlFor="profile-phone"
              className="flex items-center gap-2 text-sm font-semibold text-[#193F5B]"
            >
              <Phone className="size-4 text-[#378A88]" />
              Phone Number
            </label>

            <Input
              id="profile-phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Enter your phone number"
              className="h-12 rounded-xl border-slate-200 bg-slate-50/60 px-4 shadow-none transition focus-visible:border-[#378A88] focus-visible:ring-[#378A88]/20"
            />
          </div>
        </div>

        {/* Bio */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="profile-bio"
              className="flex items-center gap-2 text-sm font-semibold text-[#193F5B]"
            >
              <FileText className="size-4 text-[#378A88]" />
              About Me
            </label>

            <span className="text-xs text-slate-400">{bio.length}/500</span>
          </div>

          <Textarea
            id="profile-bio"
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            placeholder="Tell us a little about yourself..."
            rows={5}
            maxLength={500}
            className="min-h-32 resize-y rounded-xl border-slate-200 bg-slate-50/60 px-4 py-3 shadow-none transition focus-visible:border-[#378A88] focus-visible:ring-[#378A88]/20"
          />

          <p className="text-xs text-slate-400">
            Share a short introduction to personalize your CareSync experience.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-slate-400">
            Your information is securely stored with your account.
          </p>

          <Button
            type="submit"
            disabled={isSaving || isUploading}
            className="h-11 rounded-xl bg-[#0D6046] px-6 font-semibold text-white shadow-sm transition hover:bg-[#094B36] disabled:opacity-70"
          >
            {isSaving ? (
              <>
                <LoaderCircle className="mr-2 size-4 animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save className="mr-2 size-4" />
                Save Changes
                <ArrowUpRight className="ml-1 size-4" />
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Security Note */}
      <div className="flex gap-3 rounded-xl border border-[#DCEAE5] bg-[#F5FAF7] p-4">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#0D6046]" />

        <div>
          <h4 className="text-sm font-semibold text-[#193F5B]">
            Your privacy matters
          </h4>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            CareSync protects your account information. Your profile details
            are only updated when you save your changes.
          </p>
        </div>
      </div>
    </div>
  );
}
