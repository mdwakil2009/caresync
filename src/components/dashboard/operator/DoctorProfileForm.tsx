
"use client";

import { useRef, useState } from "react";
import type { ElementType, ReactNode, ChangeEvent, FormEvent } from "react";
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
  BriefcaseMedical,
  GraduationCap,
  Award,
  MapPin,
  Wallet,
  Building2,
  Stethoscope,
  Clock3,
} from "lucide-react";
import { notify } from "@/lib/toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  updateMyProfile,
  uploadProfileImage,
  updateMyDoctorProfile,
} from "@/lib/actions/dashboard/profile.action";

type DoctorProfile = {
  id: string;
  degree: string;
  specialization: string;
  bmdcNumber: string;
  experience: number;
  consultationFee: number;
  clinicName: string;
  clinicAddress: string;
  bio?: string;
  status: string;
  isVerified: boolean;
  user?: {
    name: string;
    email: string;
    image?: string | null;
    phone?: string;
  };
};

type DoctorProfileFormProps = {
  doctor: DoctorProfile;
};

type SectionHeadingProps = {
  icon: ElementType;
  title: string;
  description: string;
  number: string;
};

type FieldLabelProps = {
  htmlFor: string;
  icon: ElementType;
  children: ReactNode;
  required?: boolean;
  suffix?: ReactNode;
};

const inputClass =
  "h-12 w-full rounded-xl border-line bg-surface/60 px-4 text-sm text-ink shadow-none transition-all placeholder:text-ink-muted/70 hover:border-brand/40 focus-visible:border-brand focus-visible:bg-white focus-visible:ring-[3px] focus-visible:ring-brand/20 disabled:border-line disabled:bg-surface disabled:text-ink-muted disabled:opacity-100";

const sectionClass =
  "rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] sm:p-7";

function SectionHeading({
  icon: Icon,
  title,
  description,
  number,
}: SectionHeadingProps) {
  return (
    <div className="mb-7 flex items-start gap-4 border-b border-line/70 pb-5">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand ring-1 ring-brand/10 ring-inset">
        <Icon className="size-5" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-bold tracking-tight text-ink sm:text-lg">
            {title}
          </h3>

          <span className="rounded-md bg-surface px-2 py-0.5 text-[10px] font-bold tracking-wider text-ink-muted">
            {number}
          </span>
        </div>

        <p className="mt-1 text-xs leading-5 text-ink-muted sm:text-[13px]">
          {description}
        </p>
      </div>
    </div>
  );
}

function FieldLabel({
  htmlFor,
  icon: Icon,
  children,
  required = false,
  suffix,
}: FieldLabelProps) {
  return (
    <div className="mb-2.5 flex min-h-5 items-center justify-between gap-2">
      <label
        htmlFor={htmlFor}
        className="flex min-w-0 items-center gap-2 text-[13px] font-semibold text-ink"
      >
        <Icon className="size-4 shrink-0 text-brand" />
        <span>{children}</span>
        {required && <span className="text-red-500">*</span>}
      </label>

      {suffix}
    </div>
  );
}

function FormField({
  children,
}: {
  children: ReactNode;
}) {
  return <div className="min-w-0">{children}</div>;
}

export default function DoctorProfileForm({
  doctor,
}: DoctorProfileFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(doctor.user?.name || "");
  const [phone, setPhone] = useState(doctor.user?.phone || "");
  const [profileImage, setProfileImage] = useState(
    doctor.user?.image || "",
  );

  const [degree, setDegree] = useState(doctor.degree || "");
  const [specialization, setSpecialization] = useState(
    doctor.specialization || "",
  );
  const [bmdcNumber, setBmdcNumber] = useState(
    doctor.bmdcNumber || "",
  );
  const [experience, setExperience] = useState(
    String(doctor.experience ?? ""),
  );
  const [consultationFee, setConsultationFee] = useState(
    String(doctor.consultationFee ?? ""),
  );
  const [clinicName, setClinicName] = useState(
    doctor.clinicName || "",
  );
  const [clinicAddress, setClinicAddress] = useState(
    doctor.clinicAddress || "",
  );
  const [bio, setBio] = useState(doctor.bio || "");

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
      notify.success("Photo uploaded! Save changes to update your profile.");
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

    if (
      !degree.trim() ||
      !specialization.trim() ||
      !bmdcNumber.trim() ||
      !clinicName.trim() ||
      !clinicAddress.trim()
    ) {
      notify.error("Please complete all required professional fields.");
      return;
    }

    if (
      experience.trim() === "" ||
      consultationFee.trim() === "" ||
      !Number.isFinite(Number(experience)) ||
      !Number.isFinite(Number(consultationFee)) ||
      Number(experience) < 0 ||
      Number(consultationFee) < 0
    ) {
      notify.error("Please enter valid experience and consultation fee.");
      return;
    }

    if (isUploading) {
      notify.error("Please wait until image upload is complete.");
      return;
    }

    setIsSaving(true);

    try {
      const personalResult = await updateMyProfile({
        name: name.trim(),
        phone: phone.trim(),
        bio: "",
        image: profileImage,
      });

      if (!personalResult.success) {
        notify.error(personalResult.message);
        return;
      }

      const doctorResult = await updateMyDoctorProfile({
        degree: degree.trim(),
        specialization: specialization.trim(),
        bmdcNumber: bmdcNumber.trim(),
        experience: Number(experience),
        consultationFee: Number(consultationFee),
        clinicName: clinicName.trim(),
        clinicAddress: clinicAddress.trim(),
        bio: bio.trim(),
      });

      if (!doctorResult.success) {
        notify.error(
          `Personal information saved, but professional information failed: ${doctorResult.message}`,
        );
        return;
      }

      notify.success("Doctor profile updated successfully.");
      router.refresh();
    } catch {
      notify.error("Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const statusLabel =
    doctor.status === "approved"
      ? "Verified Doctor"
      : doctor.status === "rejected"
        ? "Application Rejected"
        : "Verification Pending";

  const statusClass =
    doctor.status === "approved"
      ? "border-emerald-200/70 bg-emerald-50 text-emerald-700"
      : doctor.status === "rejected"
        ? "border-red-200/70 bg-red-50 text-red-600"
        : "border-amber-200/70 bg-amber-50 text-amber-700";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-8 sm:space-y-7">
      {/* Profile Header */}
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
            <Stethoscope className="size-4" />
            CARESYNC / DOCTOR PROFILE
          </div>
        </div>

        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end">
            <div className="relative size-24 shrink-0 sm:size-28">
              <div className="flex size-full items-center justify-center overflow-hidden rounded-3xl border-4 border-white bg-gradient-to-br from-ink to-brand text-2xl font-bold text-white shadow-[0_18px_36px_-18px_rgba(25,63,91,0.6)]">
                {profileImage ? (
                  <Image
                    src={profileImage}
                    alt={name || "Doctor"}
                    width={112}
                    height={112}
                    unoptimized
                    className="size-full object-cover"
                  />
                ) : (
                  initials || <UserRound className="size-10" />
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
                  {name || "Doctor Profile"}
                </h2>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusClass}`}
                >
                  <CheckCircle2 className="size-3.5" />
                  {statusLabel}
                </span>
              </div>

              <p className="mt-1.5 text-sm break-all text-ink-muted">
                {doctor.user?.email}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium text-ink-soft">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/60 px-2.5 py-1">
                  <BriefcaseMedical className="size-3.5 text-brand" />
                  {specialization || "Medical Professional"}
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/60 px-2.5 py-1">
                  <GraduationCap className="size-3.5 text-brand" />
                  {degree || "Qualification"}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-start rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs font-semibold text-brand sm:self-end">
              <ShieldCheck className="size-4" />
              Secure Account
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-4">
            <div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || isSaving}
                className="inline-flex items-center gap-2 text-xs font-semibold text-brand transition hover:text-ink disabled:opacity-50"
              >
                <ImagePlus className="size-4" />
                {isUploading ? "Uploading photo..." : "Change profile photo"}
              </button>

              <p className="mt-1 text-[11px] text-ink-muted">
                JPG or PNG · Maximum 5MB
              </p>
            </div>

            <p className="text-xs text-ink-muted">
              Keep your professional information up to date.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information */}
        <section className={sectionClass}>
          <SectionHeading
            icon={UserRound}
            title="Personal Information"
            description="Your basic account details and contact information."
            number="01"
          />

          <div className="grid gap-x-6 gap-y-6 md:grid-cols-2">
            <FormField>
              <FieldLabel htmlFor="doctor-name" icon={UserRound} required>
                Full Name
              </FieldLabel>
              <Input
                id="doctor-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your full name"
                required
                maxLength={100}
                className={inputClass}
              />
            </FormField>

            <FormField>
              <FieldLabel htmlFor="doctor-email" icon={Mail}>
                Email Address
              </FieldLabel>
              <Input
                id="doctor-email"
                type="email"
                value={doctor.user?.email || ""}
                disabled
                className={inputClass}
              />
              <p className="mt-2 text-[11px] text-ink-muted">
                Registered email cannot be changed here.
              </p>
            </FormField>

            <FormField>
              <FieldLabel htmlFor="doctor-phone" icon={Phone}>
                Phone Number
              </FieldLabel>
              <Input
                id="doctor-phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Enter your phone number"
                className={inputClass}
              />
            </FormField>
          </div>
        </section>

        {/* Professional Information */}
        <section className={sectionClass}>
          <SectionHeading
            icon={BriefcaseMedical}
            title="Professional Information"
            description="Your medical qualifications, specialization and consultation details."
            number="02"
          />

          <div className="grid gap-x-6 gap-y-6 md:grid-cols-2">
            <FormField>
              <FieldLabel htmlFor="doctor-degree" icon={GraduationCap} required>
                Medical Degree
              </FieldLabel>
              <Input
                id="doctor-degree"
                value={degree}
                onChange={(event) => setDegree(event.target.value)}
                placeholder="e.g. MBBS, FCPS"
                required
                maxLength={150}
                className={inputClass}
              />
            </FormField>

            <FormField>
              <FieldLabel
                htmlFor="doctor-specialization"
                icon={Stethoscope}
                required
              >
                Specialization
              </FieldLabel>
              <Input
                id="doctor-specialization"
                value={specialization}
                onChange={(event) => setSpecialization(event.target.value)}
                placeholder="e.g. Cardiology"
                required
                maxLength={150}
                className={inputClass}
              />
            </FormField>

            <FormField>
              <FieldLabel htmlFor="doctor-bmdc" icon={Award} required>
                BMDC Registration Number
              </FieldLabel>
              <Input
                id="doctor-bmdc"
                value={bmdcNumber}
                onChange={(event) => setBmdcNumber(event.target.value)}
                placeholder="Enter BMDC number"
                required
                maxLength={100}
                className={inputClass}
              />
            </FormField>

            <FormField>
              <FieldLabel htmlFor="doctor-experience" icon={Clock3} required>
                Years of Experience
              </FieldLabel>
              <Input
                id="doctor-experience"
                type="number"
                min="0"
                value={experience}
                onChange={(event) => setExperience(event.target.value)}
                placeholder="e.g. 5"
                required
                className={inputClass}
              />
            </FormField>

            <FormField>
              <FieldLabel
                htmlFor="doctor-fee"
                icon={Wallet}
                required
                suffix={
                  <span className="text-[11px] font-medium text-ink-muted">
                    BDT (à§³)
                  </span>
                }
              >
                Consultation Fee
              </FieldLabel>

              <div className="relative">
                <span className="absolute top-1/2 left-4 -translate-y-1/2 text-sm font-bold text-brand">
                  à§³
                </span>
                <Input
                  id="doctor-fee"
                  type="number"
                  min="0"
                  value={consultationFee}
                  onChange={(event) => setConsultationFee(event.target.value)}
                  placeholder="Enter consultation fee"
                  required
                  className={`${inputClass} pl-9`}
                />
              </div>
            </FormField>
          </div>
        </section>

        {/* Clinic Information */}
        <section className={sectionClass}>
          <SectionHeading
            icon={Building2}
            title="Clinic Information"
            description="Where patients can find you for consultation."
            number="03"
          />

          <div className="grid gap-x-6 gap-y-6 md:grid-cols-2">
            <FormField>
              <FieldLabel htmlFor="doctor-clinic" icon={Building2} required>
                Clinic / Hospital Name
              </FieldLabel>
              <Input
                id="doctor-clinic"
                value={clinicName}
                onChange={(event) => setClinicName(event.target.value)}
                placeholder="Enter clinic name"
                required
                maxLength={150}
                className={inputClass}
              />
            </FormField>

            <FormField>
              <FieldLabel htmlFor="doctor-address" icon={MapPin} required>
                Clinic Address
              </FieldLabel>
              <Input
                id="doctor-address"
                value={clinicAddress}
                onChange={(event) => setClinicAddress(event.target.value)}
                placeholder="Enter clinic address"
                required
                maxLength={250}
                className={inputClass}
              />
            </FormField>
          </div>
        </section>

        {/* Professional Bio */}
        <section className={sectionClass}>
          <SectionHeading
            icon={FileText}
            title="Professional Biography"
            description="Introduce your professional background and medical practice."
            number="04"
          />

          <div>
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <label
                htmlFor="doctor-bio"
                className="text-[13px] font-semibold text-ink"
              >
                About You
              </label>

              <span className="text-xs font-medium text-ink-muted tabular-nums">
                {bio.length}/500
              </span>
            </div>

            <Textarea
              id="doctor-bio"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder="Write a short professional introduction about your medical experience, expertise and approach to patient care..."
              rows={6}
              maxLength={500}
              className="min-h-36 w-full resize-y rounded-xl border-line bg-surface/60 px-4 py-3 text-sm leading-6 text-ink shadow-none transition-all placeholder:text-ink-muted/70 hover:border-brand/40 focus-visible:border-brand focus-visible:bg-white focus-visible:ring-[3px] focus-visible:ring-brand/20"
            />
          </div>
        </section>

        {/* Save Actions */}
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-gradient-to-r from-brand-soft to-white p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="flex items-start gap-3.5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand shadow-sm ring-1 ring-brand/10">
              <ShieldCheck className="size-5" />
            </div>

            <div>
              <p className="text-sm font-semibold text-ink">
                Your profile is protected
              </p>
              <p className="mt-1 max-w-md text-xs leading-5 text-ink-soft">
                Verification status and account permissions can only be
                managed by CareSync administrators.
              </p>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSaving || isUploading}
            className="h-12 shrink-0 rounded-xl px-7 font-semibold"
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
    </div>
  );
}
