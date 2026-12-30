
"use client";

import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  BriefcaseMedical,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Clock3,
  FileText,
  GraduationCap,
  ImagePlus,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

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

type FieldProps = {
  id: string;
  label: string;
  icon: LucideIcon;
  children: ReactNode;
  required?: boolean;
  hint?: string;
};

const inputClass =
  "h-12 w-full rounded-xl border border-line bg-surface/40 px-4 text-sm text-ink shadow-none transition-colors placeholder:text-ink-muted/70 hover:border-brand/40 focus-visible:border-brand focus-visible:bg-white focus-visible:ring-[3px] focus-visible:ring-brand/15 disabled:cursor-not-allowed disabled:bg-surface disabled:opacity-70";

const textareaClass =
  "min-h-36 w-full resize-y rounded-xl border border-line bg-surface/40 px-4 py-3 text-sm leading-6 text-ink shadow-none transition-colors placeholder:text-ink-muted/70 hover:border-brand/40 focus-visible:border-brand focus-visible:bg-white focus-visible:ring-[3px] focus-visible:ring-brand/15";

function Field({
  id,
  label,
  icon: Icon,
  children,
  required,
  hint,
}: FieldProps) {
  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="flex items-center gap-2 text-[13px] font-semibold text-ink"
        >
          <Icon className="size-4 text-brand" />
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      </div>

      {children}

      {hint && (
        <p className="mt-2 text-[11px] leading-5 text-ink-muted">{hint}</p>
      )}
    </div>
  );
}

function SectionHeader({
  number,
  icon: Icon,
  title,
  description,
}: {
  number: string;
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-3.5 border-b border-line/80 pb-5">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
        <Icon className="size-[19px]" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-bold tracking-tight text-ink">
            {title}
          </h3>
          <span className="rounded-md bg-surface px-2 py-0.5 text-[10px] font-bold tracking-wider text-ink-muted">
            {number}
          </span>
        </div>

        <p className="mt-1 text-xs leading-5 text-ink-muted">
          {description}
        </p>
      </div>
    </div>
  );
}

function ProfileCard({
  name,
  image,
  initials,
  email,
  specialization,
  statusLabel,
  statusClass,
  isUploading,
  isSaving,
  onUpload,
}: {
  name: string;
  image: string;
  initials: string;
  email: string;
  specialization: string;
  statusLabel: string;
  statusClass: string;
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
          <Stethoscope className="size-3.5" />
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
                  alt={name || "Doctor"}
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

          <span
            className={`mb-1 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-bold ${statusClass}`}
          >
            <CheckCircle2 className="size-3.5" />
            {statusLabel}
          </span>
        </div>

        <div className="mt-4">
          <h2 className="break-words text-lg font-bold tracking-tight text-ink">
            {name || "Doctor Profile"}
          </h2>

          <p className="mt-1 break-all text-xs text-ink-muted">{email}</p>

          <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-lg bg-brand-soft px-3 py-2 text-xs font-semibold text-brand">
            <BriefcaseMedical className="size-3.5 shrink-0" />
            <span className="truncate">
              {specialization || "Medical Professional"}
            </span>
          </div>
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
            JPG or PNG · Maximum 5MB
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
  degree,
  specialization,
  bmdcNumber,
  clinicName,
  clinicAddress,
  bio,
}: {
  name: string;
  image: string;
  phone: string;
  degree: string;
  specialization: string;
  bmdcNumber: string;
  clinicName: string;
  clinicAddress: string;
  bio: string;
}) {
  const items = [
    { label: "Full name", complete: Boolean(name.trim()) },
    { label: "Profile photo", complete: Boolean(image) },
    { label: "Contact number", complete: Boolean(phone.trim()) },
    { label: "Medical degree", complete: Boolean(degree.trim()) },
    { label: "Specialization", complete: Boolean(specialization.trim()) },
    { label: "BMDC number", complete: Boolean(bmdcNumber.trim()) },
    { label: "Clinic information", complete: Boolean(clinicName.trim() && clinicAddress.trim()) },
    { label: "Professional bio", complete: Boolean(bio.trim()) },
  ];

  const completed = items.filter((item) => item.complete).length;
  const percentage = Math.round((completed / items.length) * 100);

  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-ink">Profile completion</p>
          <p className="mt-1 text-xs text-ink-muted">
            Keep your profile up to date.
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

export default function DoctorProfileForm({
  doctor,
}: DoctorProfileFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(doctor.user?.name || "");
  const [phone, setPhone] = useState(doctor.user?.phone || "");
  const [profileImage, setProfileImage] = useState(doctor.user?.image || "");

  const [degree, setDegree] = useState(doctor.degree || "");
  const [specialization, setSpecialization] = useState(
    doctor.specialization || "",
  );
  const [bmdcNumber, setBmdcNumber] = useState(doctor.bmdcNumber || "");
  const [experience, setExperience] = useState(
    String(doctor.experience ?? ""),
  );
  const [consultationFee, setConsultationFee] = useState(
    String(doctor.consultationFee ?? ""),
  );
  const [clinicName, setClinicName] = useState(doctor.clinicName || "");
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
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : doctor.status === "rejected"
        ? "border-red-200 bg-red-50 text-red-600"
        : "border-amber-200 bg-amber-50 text-amber-700";

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-10">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        className="hidden"
      />

      <form onSubmit={handleSubmit}>
        <div className="grid items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)]">
          {/* Left column */}
          <aside className="space-y-5 lg:sticky lg:top-6">
            <ProfileCard
              name={name}
              image={profileImage}
              initials={initials}
              email={doctor.user?.email || ""}
              specialization={specialization}
              statusLabel={statusLabel}
              statusClass={statusClass}
              isUploading={isUploading}
              isSaving={isSaving}
              onUpload={() => fileInputRef.current?.click()}
            />

            <CompletionCard
              name={name}
              image={profileImage}
              phone={phone}
              degree={degree}
              specialization={specialization}
              bmdcNumber={bmdcNumber}
              clinicName={clinicName}
              clinicAddress={clinicAddress}
              bio={bio}
            />

            <div className="rounded-2xl border border-brand/15 bg-brand-soft/60 p-4">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand">
                  <ShieldCheck className="size-[18px]" />
                </div>

                <div>
                  <p className="text-xs font-bold text-ink">
                    Account protection
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-ink-muted">
                    Your verification status and account permissions are
                    managed by CareSync administrators.
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* Right column */}
          <div className="min-w-0 space-y-5">
            {/* Personal information */}
            <section className="rounded-2xl border border-line bg-white p-5 sm:p-7">
              <SectionHeader
                number="01"
                icon={UserRound}
                title="Personal Information"
                description="Your basic account details and contact information."
              />

              <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
                <Field
                  id="doctor-name"
                  label="Full Name"
                  icon={UserRound}
                  required
                >
                  <Input
                    id="doctor-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Enter your full name"
                    required
                    maxLength={100}
                    className={inputClass}
                  />
                </Field>

                <Field
                  id="doctor-email"
                  label="Email Address"
                  icon={Mail}
                  hint="Your registered email address cannot be changed here."
                >
                  <Input
                    id="doctor-email"
                    type="email"
                    value={doctor.user?.email || ""}
                    disabled
                    className={inputClass}
                  />
                </Field>

                <Field
                  id="doctor-phone"
                  label="Phone Number"
                  icon={Phone}
                >
                  <Input
                    id="doctor-phone"
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="Enter your phone number"
                    className={inputClass}
                  />
                </Field>
              </div>
            </section>

            {/* Professional information */}
            <section className="rounded-2xl border border-line bg-white p-5 sm:p-7">
              <SectionHeader
                number="02"
                icon={BriefcaseMedical}
                title="Professional Information"
                description="Your qualifications, medical expertise and consultation details."
              />

              <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
                <Field
                  id="doctor-degree"
                  label="Medical Degree"
                  icon={GraduationCap}
                  required
                >
                  <Input
                    id="doctor-degree"
                    value={degree}
                    onChange={(event) => setDegree(event.target.value)}
                    placeholder="e.g. MBBS, FCPS"
                    required
                    maxLength={150}
                    className={inputClass}
                  />
                </Field>

                <Field
                  id="doctor-specialization"
                  label="Specialization"
                  icon={Stethoscope}
                  required
                >
                  <Input
                    id="doctor-specialization"
                    value={specialization}
                    onChange={(event) => setSpecialization(event.target.value)}
                    placeholder="e.g. Cardiology"
                    required
                    maxLength={150}
                    className={inputClass}
                  />
                </Field>

                <Field
                  id="doctor-bmdc"
                  label="BMDC Registration Number"
                  icon={Award}
                  required
                >
                  <Input
                    id="doctor-bmdc"
                    value={bmdcNumber}
                    onChange={(event) => setBmdcNumber(event.target.value)}
                    placeholder="Enter your BMDC number"
                    required
                    maxLength={100}
                    className={inputClass}
                  />
                </Field>

                <Field
                  id="doctor-experience"
                  label="Years of Experience"
                  icon={Clock3}
                  required
                >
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
                </Field>

                <Field
                  id="doctor-fee"
                  label="Consultation Fee"
                  icon={Wallet}
                  required
                  hint="Enter your consultation fee in Bangladeshi Taka."
                >
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-brand">
                      ৳
                    </span>

                    <Input
                      id="doctor-fee"
                      type="number"
                      min="0"
                      value={consultationFee}
                      onChange={(event) =>
                        setConsultationFee(event.target.value)
                      }
                      placeholder="Enter consultation fee"
                      required
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </Field>
              </div>
            </section>

            {/* Clinic information */}
            <section className="rounded-2xl border border-line bg-white p-5 sm:p-7">
              <SectionHeader
                number="03"
                icon={Building2}
                title="Clinic Information"
                description="Your workplace and consultation location."
              />

              <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
                <Field
                  id="doctor-clinic"
                  label="Clinic / Hospital Name"
                  icon={Building2}
                  required
                >
                  <Input
                    id="doctor-clinic"
                    value={clinicName}
                    onChange={(event) => setClinicName(event.target.value)}
                    placeholder="Enter clinic or hospital name"
                    required
                    maxLength={150}
                    className={inputClass}
                  />
                </Field>

                <Field
                  id="doctor-address"
                  label="Clinic Address"
                  icon={MapPin}
                  required
                >
                  <Input
                    id="doctor-address"
                    value={clinicAddress}
                    onChange={(event) => setClinicAddress(event.target.value)}
                    placeholder="Enter clinic address"
                    required
                    maxLength={250}
                    className={inputClass}
                  />
                </Field>
              </div>
            </section>

            {/* Biography */}
            <section className="rounded-2xl border border-line bg-white p-5 sm:p-7">
              <SectionHeader
                number="04"
                icon={FileText}
                title="Professional Biography"
                description="Help patients understand your background and approach to care."
              />

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="doctor-bio"
                    className="text-[13px] font-semibold text-ink"
                  >
                    About You
                  </label>

                  <span className="text-xs tabular-nums text-ink-muted">
                    {bio.length}/500
                  </span>
                </div>

                <Textarea
                  id="doctor-bio"
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  placeholder="Write a short introduction about your medical experience, expertise and approach to patient care..."
                  rows={6}
                  maxLength={500}
                  className={textareaClass}
                />

                <p className="mt-2 text-[11px] leading-5 text-ink-muted">
                  Keep your biography clear, professional and easy for
                  patients to understand.
                </p>
              </div>
            </section>

            {/* Save section */}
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
          </div>
        </div>
      </form>
    </div>
  );
}
