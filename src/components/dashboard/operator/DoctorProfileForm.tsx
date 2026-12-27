
"use client";

import { useRef, useState } from "react";
import type { ElementType, ReactNode, ChangeEvent, FormEvent } from "react";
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
import { toast } from "sonner";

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
  "h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-[#193F5B] shadow-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus-visible:border-[#378A88] focus-visible:ring-4 focus-visible:ring-[#378A88]/10 disabled:bg-slate-50 disabled:opacity-100";

const sectionClass =
  "rounded-2xl border border-[#E5ECE9] bg-white p-5 shadow-[0_2px_12px_rgba(25,63,91,0.025)] sm:p-7";

function SectionHeading({
  icon: Icon,
  title,
  description,
  number,
}: SectionHeadingProps) {
  return (
    <div className="mb-7 flex items-start gap-4 border-b border-slate-100 pb-5">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F0] text-[#0D6046]">
        <Icon className="size-5" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-bold tracking-tight text-[#193F5B] sm:text-lg">
            {title}
          </h3>

          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold tracking-wider text-slate-400">
            {number}
          </span>
        </div>

        <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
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
        className="flex min-w-0 items-center gap-2 text-[13px] font-semibold text-[#193F5B]"
      >
        <Icon className="size-4 shrink-0 text-[#378A88]" />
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    if (
      !degree.trim() ||
      !specialization.trim() ||
      !bmdcNumber.trim() ||
      !clinicName.trim() ||
      !clinicAddress.trim()
    ) {
      toast.error("Please complete all required professional fields.");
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
      toast.error("Please enter valid experience and consultation fee.");
      return;
    }

    if (isUploading) {
      toast.error("Please wait until image upload is complete.");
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
        toast.error(personalResult.message);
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
        toast.error(
          `Personal information saved, but professional information failed: ${doctorResult.message}`,
        );
        return;
      }

      toast.success("Doctor profile updated successfully.");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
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
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-8 sm:space-y-7">
      {/* Profile Header */}
      <div className="overflow-hidden rounded-2xl border border-[#DCEAE5] bg-white shadow-[0_4px_24px_rgba(25,63,91,0.04)]">
        <div className="relative h-32 overflow-hidden bg-[#193F5B] sm:h-40">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(55,138,136,0.45),transparent_35%),linear-gradient(115deg,#193F5B,#0D6046)]" />
          <div className="absolute -right-8 -top-24 size-64 rounded-full border border-white/10" />
          <div className="absolute -right-2 -top-16 size-48 rounded-full border border-white/10" />

          <div className="absolute left-6 top-6 flex items-center gap-2 text-[11px] font-semibold tracking-[0.15em] text-white/75 sm:left-8">
            <Stethoscope className="size-4" />
            CARESYNC / DOCTOR PROFILE
          </div>
        </div>

        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end">
            <div className="relative size-24 shrink-0 sm:size-28">
              <div className="flex size-full items-center justify-center overflow-hidden rounded-2xl border-[5px] border-white bg-[#0D6046] text-3xl font-bold text-white shadow-lg">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt={name || "Doctor"}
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
                className="absolute -bottom-2 -right-2 flex size-9 items-center justify-center rounded-xl border-2 border-white bg-[#0D6046] text-white shadow-md transition hover:bg-[#094B36] disabled:opacity-60"
              >
                {isUploading ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <Camera className="size-4" />
                )}
              </button>
            </div>

            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold tracking-tight text-[#193F5B] sm:text-3xl">
                  {name || "Doctor Profile"}
                </h2>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${statusClass}`}
                >
                  <CheckCircle2 className="size-3.5" />
                  {statusLabel}
                </span>
              </div>

              <p className="mt-1.5 break-all text-sm text-slate-500">
                {doctor.user?.email}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <BriefcaseMedical className="size-3.5 text-[#378A88]" />
                  {specialization || "Medical Professional"}
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="size-3.5 text-[#378A88]" />
                  {degree || "Qualification"}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-start rounded-xl border border-[#DCEAE5] bg-[#F5FAF7] px-3 py-2 text-xs font-semibold text-[#0D6046] sm:self-end">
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

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || isSaving}
                className="inline-flex items-center gap-2 text-xs font-bold text-[#0D6046] transition hover:text-[#378A88] disabled:opacity-50"
              >
                <ImagePlus className="size-4" />
                {isUploading ? "Uploading photo..." : "Change profile photo"}
              </button>

              <p className="mt-1 text-[11px] text-slate-400">
                JPG or PNG · Maximum 5MB
              </p>
            </div>

            <p className="text-xs text-slate-400">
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
              <p className="mt-2 text-[11px] text-slate-400">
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
                  <span className="text-[11px] font-medium text-slate-400">
                    BDT (৳)
                  </span>
                }
              >
                Consultation Fee
              </FieldLabel>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#378A88]">
                  ৳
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
                className="text-[13px] font-semibold text-[#193F5B]"
              >
                About You
              </label>

              <span className="text-xs font-medium tabular-nums text-slate-400">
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
              className="min-h-36 w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-[#193F5B] shadow-none placeholder:text-slate-400 transition-all focus-visible:border-[#378A88] focus-visible:ring-4 focus-visible:ring-[#378A88]/10"
            />
          </div>
        </section>

        {/* Save Actions */}
        <div className="flex flex-col gap-4 rounded-2xl border border-[#DCEAE5] bg-[#F5FAF7] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0D6046]">
              <ShieldCheck className="size-5" />
            </div>

            <div>
              <p className="text-sm font-bold text-[#193F5B]">
                Your profile is protected
              </p>
              <p className="mt-1 max-w-md text-xs leading-5 text-slate-500">
                Verification status and account permissions can only be
                managed by CareSync administrators.
              </p>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSaving || isUploading}
            className="h-12 shrink-0 rounded-xl bg-[#0D6046] px-7 font-semibold text-white shadow-sm transition hover:bg-[#094B36] disabled:opacity-70"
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
                <ArrowUpRight className="ml-2 size-4" />
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
