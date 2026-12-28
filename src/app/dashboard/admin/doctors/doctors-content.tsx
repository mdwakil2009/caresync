"use client";

import { useEffect, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import {
  AlertCircle,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock3,
  Eye,
  GraduationCap,
  LoaderCircle,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  ShieldX,
  Stethoscope,
  UserRound,
  UserRoundX,
  Users,
  X,
  XCircle,
} from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import DashboardEmptyState from "@/components/dashboard/shared/DashboardEmptyState";
import DashboardPageHeader from "@/components/dashboard/shared/DashboardPageHeader";
import DashboardSection from "@/components/dashboard/shared/DashboardSection";
import DashboardStatusBadge from "@/components/dashboard/shared/DashboardStatusBadge";

import {
  getManagedDoctors,
  updateManagedDoctorAccountStatus,
  updateManagedDoctorVerification,
  type AdminManagedDoctor,
} from "@/lib/actions/dashboard/doctor-management.action";

type DoctorStatus = "" | "pending" | "approved" | "rejected";
type AccountStatus = "" | "active" | "suspended";

type ManagementAction =
  | {
      type: "verification";
      doctor: AdminManagedDoctor;
      value: boolean;
    }
  | {
      type: "account";
      doctor: AdminManagedDoctor;
      value: "active" | "suspended";
    };

const statusConfig = {
  pending: {
    label: "Pending",
    icon: Clock3,
    tone: "warning",
  },
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    tone: "success",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    tone: "danger",
  },
} as const;

const doctorStatusOptions = [
  { value: "all", label: "All doctor statuses", dot: "bg-[#9FB3BC]" },
  { value: "pending", label: "Pending", dot: "bg-amber-500" },
  { value: "approved", label: "Approved", dot: "bg-emerald-500" },
  { value: "rejected", label: "Rejected", dot: "bg-rose-500" },
];

const accountStatusOptions = [
  { value: "all", label: "All account statuses", dot: "bg-[#9FB3BC]" },
  { value: "active", label: "Active", dot: "bg-emerald-500" },
  { value: "suspended", label: "Suspended", dot: "bg-rose-500" },
];

const formatDate = (value?: string) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getInitials = (name?: string | null) =>
  name
    ?.replace(/^dr\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "DR";

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export default function DoctorsContent() {
  const [doctors, setDoctors] = useState<AdminManagedDoctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [doctorStatus, setDoctorStatus] = useState<DoctorStatus>("");
  const [accountStatus, setAccountStatus] = useState<AccountStatus>("");

  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");

  // Wait until typing pauses before calling the server
  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);

  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] =
    useState<AdminManagedDoctor | null>(null);

  const [confirmation, setConfirmation] =
    useState<ManagementAction | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let isActive = true;

    const loadDoctors = async () => {
      setIsLoading(true);

      try {
        const result = await getManagedDoctors({
          search,
          status: doctorStatus,
          accountStatus,
        });

        if (isActive) {
          setDoctors(result);
          setError("");
        }
      } catch (error) {
        if (isActive) {
          setDoctors([]);
          setError(
            getErrorMessage(error, "Failed to load doctors."),
          );
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    loadDoctors();

    return () => {
      isActive = false;
    };
  }, [search, doctorStatus, accountStatus, reloadKey]);

  const reload = () => {
    setError("");
    setIsLoading(true);
    setReloadKey((key) => key + 1);
  };

  const openDetails = (doctor: AdminManagedDoctor) => {
    setSelectedDoctor(doctor);
    setIsDetailsOpen(true);
  };

  const openConfirmation = (action: ManagementAction) => {
    setActionError("");
    setConfirmation(action);
  };

  const handleAction = async () => {
    if (!confirmation) return;

    setIsUpdating(true);
    setActionError("");

    try {
      if (confirmation.type === "verification") {
        await updateManagedDoctorVerification(
          confirmation.doctor.id,
          confirmation.value,
        );
      } else {
        const userId = confirmation.doctor.user?.id;

        if (!userId) {
          throw new Error("Doctor account information is unavailable.");
        }

        await updateManagedDoctorAccountStatus(
          userId,
          confirmation.value,
        );
      }

      setConfirmation(null);
      setIsDetailsOpen(false);
      setSelectedDoctor(null);
      reload();
    } catch (error) {
      setActionError(
        getErrorMessage(error, "Failed to update doctor."),
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const renderDoctorActions = (doctor: AdminManagedDoctor) => (
    <div className="flex items-center justify-end gap-2">
      <Button
        variant="outline"
        size="icon-sm"
        onClick={() => openDetails(doctor)}
        aria-label="View doctor details"
        title="View details"
      >
        <Eye className="size-4" />
      </Button>
    </div>
  );

  const actionDoctor = confirmation?.doctor;

  const hasFilters = Boolean(query || doctorStatus || accountStatus);

  const clearFilters = () => {
    setQuery("");
    setSearch("");
    setDoctorStatus("");
    setAccountStatus("");
  };

  const summary = [
    {
      label: "Doctors shown",
      value: doctors.length,
      icon: Users,
      style: "bg-[#EAF3F3] text-[#2C706E] ring-[#2C706E]/10",
      bar: "from-[#193F5B] to-[#378A88]",
    },
    {
      label: "Pending review",
      value: doctors.filter((d) => d.status === "pending").length,
      icon: Clock3,
      style: "bg-amber-50 text-amber-700 ring-amber-600/10",
      bar: "from-amber-500 to-amber-300",
    },
    {
      label: "Verified",
      value: doctors.filter((d) => d.isVerified).length,
      icon: BadgeCheck,
      style: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
      bar: "from-emerald-600 to-emerald-400",
    },
    {
      label: "Suspended",
      value: doctors.filter((d) => d.accountStatus === "suspended").length,
      icon: UserRoundX,
      style: "bg-rose-50 text-rose-700 ring-rose-600/10",
      bar: "from-rose-500 to-rose-300",
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="space-y-5 pb-6"
    >
      {/* Header */}
      <DashboardPageHeader
        eyebrow="ADMIN CONTROL CENTER"
        title="Manage Doctors"
        description="Manage doctor profiles, verification and account access."
        actions={
          <Button onClick={reload} disabled={isLoading} variant="outline">
            <RefreshCw
              className={`size-4 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        }
      />

      {/* Summary (counts follow the current search and filters) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {summary.map(({ label, value, icon: Icon, style, bar }, index) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.07 }}
            whileHover={{ y: -2 }}
            className="relative flex items-center gap-3 overflow-hidden rounded-2xl border border-[#E2ECEC] bg-white p-4 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-colors hover:border-[#B9D8D6] sm:p-5"
          >
            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset sm:size-11 sm:rounded-2xl ${style}`}
            >
              <Icon className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              {isLoading ? (
                <Skeleton className="h-7 w-10" />
              ) : (
                <p className="text-[1.5rem] leading-none font-bold tracking-tight text-[#16303F] tabular-nums sm:text-[1.75rem]">
                  {value}
                </p>
              )}
              <p className="mt-1.5 text-xs font-medium text-[#5C7482]">
                {label}
              </p>
            </div>
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r opacity-80 ${bar}`}
            />
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[#E2ECEC] bg-white p-4 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)]">
        <div className="grid gap-3 md:grid-cols-[1fr_210px_210px]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#8AA0AA]"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email, specialization, BMDC..."
              aria-label="Search doctors"
              className="pl-10"
            />
          </div>

          <FilterSelect
            label="Filter by doctor status"
            value={doctorStatus || "all"}
            options={doctorStatusOptions}
            onChange={(value) =>
              setDoctorStatus(value === "all" ? "" : (value as DoctorStatus))
            }
          />

          <FilterSelect
            label="Filter by account status"
            value={accountStatus || "all"}
            options={accountStatusOptions}
            onChange={(value) =>
              setAccountStatus(value === "all" ? "" : (value as AccountStatus))
            }
          />
        </div>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="mt-3 w-fit"
          >
            <X className="size-4" />
            Clear filters
          </Button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-red-200/70 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-center gap-2 text-[13px] text-red-600">
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </p>

          <Button variant="outline" size="sm" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      {/* Doctors table */}
      <DashboardSection
        title="All Doctors"
        description={
          isLoading
            ? "Loading doctors..."
            : `${doctors.length} doctor${doctors.length === 1 ? "" : "s"} found`
        }
        icon={Stethoscope}
        iconTone="brand"
        contentClassName="p-0"
        action={
          <DashboardStatusBadge tone="brand" icon={UserRound}>
            Doctor Management
          </DashboardStatusBadge>
        }
      >
        {isLoading ? (
          <div className="space-y-4 p-5">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="flex items-center gap-4">
                <Skeleton className="size-11 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-9 w-24 rounded-lg" />
              </div>
            ))}
          </div>
        ) : doctors.length === 0 ? (
          <div className="p-5">
            <DashboardEmptyState
              icon={Stethoscope}
              title={
                error
                  ? "Unable to display doctors"
                  : "No doctors found"
              }
              description={
                error
                  ? "Please try again."
                  : "Try changing your search or filters."
              }
              className="border-0"
            />
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto cs-scroll md:block">
              <table className="w-full min-w-[760px] text-[13px]">
                <thead className="bg-[#F6FAFA]">
                  <tr className="border-b border-[#EAF1F1]">
                    {[
                      "Doctor",
                      "Specialization",
                      "Doctor Status",
                      "Account",
                      "Verification",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="h-11 px-4 text-left text-[11px] font-semibold tracking-[0.07em] whitespace-nowrap text-[#647C87] uppercase first:pl-5"
                      >
                        {heading}
                      </th>
                    ))}
                    <th className="h-11 px-4 pr-5 text-right text-[11px] font-semibold tracking-[0.07em] whitespace-nowrap text-[#647C87] uppercase">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {doctors.map((doctor) => (
                    <motion.tr
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={doctor.id}
                      className="border-b border-[#EEF4F4] transition-colors last:border-0 hover:bg-[#F7FBFB]"
                    >
                      <td className="px-4 py-3.5 first:pl-5">
                        <DoctorIdentity doctor={doctor} />
                      </td>

                      <td className="px-4 py-3.5 text-[#5C7482]">
                        {doctor.specialization || "Not provided"}
                      </td>

                      <td className="px-4 py-3.5">
                        <StatusBadge status={doctor.status} />
                      </td>

                      <td className="px-4 py-3.5">
                        <AccountBadge status={doctor.accountStatus} />
                      </td>

                      <td className="px-4 py-3.5">
                        <VerificationBadge verified={doctor.isVerified} />
                      </td>

                      <td className="px-4 py-3.5 pr-5">
                        {renderDoctorActions(doctor)}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile list */}
            <ul className="divide-y divide-[#EEF4F4] md:hidden">
              {doctors.map((doctor) => (
                <li
                  key={doctor.id}
                  className="space-y-3 p-4 transition-colors hover:bg-[#F7FBFB]"
                >
                  <DoctorIdentity doctor={doctor} />

                  <p className="text-xs text-[#6B838E]">
                    {doctor.specialization || "Not provided"} · BMDC{" "}
                    {doctor.bmdcNumber || "N/A"}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={doctor.status} />
                    <AccountBadge status={doctor.accountStatus} />
                    <VerificationBadge verified={doctor.isVerified} />
                  </div>

                  <div className="flex justify-end">
                    {renderDoctorActions(doctor)}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </DashboardSection>

      {/* Doctor details dialog */}
      <Dialog
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
      >
        <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="border-b border-[#EEF4F4] px-5 py-4 pr-12 text-left sm:px-6">
            <DialogTitle>
              Doctor Profile
            </DialogTitle>
            <DialogDescription>
              Review professional details and manage doctor access.
            </DialogDescription>
          </DialogHeader>

          {!selectedDoctor ? (
            <div className="p-6">
              <Skeleton className="h-20 w-full rounded-2xl" />
            </div>
          ) : (
            <div className="min-h-0 space-y-6 overflow-y-auto cs-scroll p-5 sm:p-6">
              {/* Identity */}
              <div className="flex flex-col gap-4 rounded-2xl border border-[#2C706E]/15 bg-gradient-to-br from-[#EAF3F3] to-[#F7FBFB] p-4 sm:flex-row sm:items-center">
                <Avatar className="size-16 border-2 border-white shadow-sm ring-1 ring-[#2C706E]/15">
                  <AvatarImage
                    src={selectedDoctor.user?.image || undefined}
                    alt={selectedDoctor.user?.name || "Doctor"}
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-gradient-to-br from-[#193F5B] to-[#2C706E] text-lg font-semibold text-white">
                    {getInitials(selectedDoctor.user?.name)}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold tracking-tight text-[#16303F]">
                      {selectedDoctor.user?.name || "Unknown doctor"}
                    </h3>
                    {selectedDoctor.isVerified && (
                      <BadgeCheck className="size-5 text-emerald-600" />
                    )}
                  </div>

                  <p className="break-all text-sm text-[#5C7482]">
                    {selectedDoctor.user?.email || "No email available"}
                  </p>
                  <p className="mt-1 text-xs text-[#6B838E] tabular-nums">
                    Joined {formatDate(selectedDoctor.createdAt)}
                  </p>
                </div>
              </div>

              {/* Status */}
              <section>
                <h3 className="mb-3 text-[13px] font-semibold text-[#16303F]">
                  Account Overview
                </h3>

                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={selectedDoctor.status} />
                  <AccountBadge status={selectedDoctor.accountStatus} />
                  <VerificationBadge verified={selectedDoctor.isVerified} />
                </div>
              </section>

              {/* Professional information */}
              <section>
                <h3 className="mb-3 text-[13px] font-semibold text-[#16303F]">
                  Professional Information
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">
                  <DetailItem
                    icon={GraduationCap}
                    label="Degree"
                    value={selectedDoctor.degree}
                  />
                  <DetailItem
                    icon={Stethoscope}
                    label="Specialization"
                    value={selectedDoctor.specialization}
                  />
                  <DetailItem
                    icon={BadgeCheck}
                    label="BMDC Number"
                    value={selectedDoctor.bmdcNumber}
                  />
                  <DetailItem
                    icon={Clock3}
                    label="Experience"
                    value={`${selectedDoctor.experience ?? 0} years`}
                  />
                  <DetailItem
                    icon={Building2}
                    label="Clinic"
                    value={selectedDoctor.clinicName}
                  />
                  <DetailItem
                    icon={MapPin}
                    label="Clinic Address"
                    value={selectedDoctor.clinicAddress}
                  />
                </div>
              </section>

              {/* Bio */}
              <section>
                <h3 className="mb-2 text-[13px] font-semibold text-[#16303F]">
                  Professional Bio
                </h3>

                <p className="whitespace-pre-line rounded-xl border border-[#EEF4F4] bg-[#F6FAFA] p-4 text-sm leading-relaxed text-[#5C7482]">
                  {selectedDoctor.bio || "No biography provided."}
                </p>
              </section>

              {/* Management actions */}
              <section>
                <h3 className="mb-3 text-[13px] font-semibold text-[#16303F]">
                  Manage Doctor
                </h3>

                <div className="space-y-4 rounded-2xl border border-[#E2ECEC] bg-[#FAFDFD] p-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-medium text-[#16303F]">
                        Verification Badge
                      </p>
                      <p className="mt-1 text-xs text-[#6B838E]">
                        Control the public verification badge.
                      </p>
                    </div>

                    {selectedDoctor.status === "approved" ? (
                      <Button
                        variant="outline"
                        disabled={isUpdating}
                        onClick={() =>
                          openConfirmation({
                            type: "verification",
                            doctor: selectedDoctor,
                            value: !selectedDoctor.isVerified,
                          })
                        }
                      >
                        {selectedDoctor.isVerified ? (
                          <>
                            <ShieldX className="size-4" />
                            Disable Badge
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="size-4" />
                            Enable Badge
                          </>
                        )}
                      </Button>
                    ) : (
                      <Badge variant="outline" className="w-fit">
                        Available after approval
                      </Badge>
                    )}
                  </div>

                  <div className="border-t border-[#EEF4F4]" />

                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-medium text-[#16303F]">
                        Account Access
                      </p>
                      <p className="mt-1 text-xs text-[#6B838E]">
                        Suspend or reactivate this doctor account.
                      </p>
                    </div>

                    <Button
                      variant={
                        selectedDoctor.accountStatus === "suspended"
                          ? "default"
                          : "destructive"
                      }
                      disabled={
                        isUpdating ||
                        !selectedDoctor.user?.id
                      }
                      onClick={() =>
                        openConfirmation({
                          type: "account",
                          doctor: selectedDoctor,
                          value:
                            selectedDoctor.accountStatus === "suspended"
                              ? "active"
                              : "suspended",
                        })
                      }
                    >
                      {selectedDoctor.accountStatus === "suspended" ? (
                        <>
                          <CheckCircle2 className="size-4" />
                          Reactivate Account
                        </>
                      ) : (
                        <>
                          <UserRoundX className="size-4" />
                          Suspend Account
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </section>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmation dialog */}
      <AlertDialog
        open={Boolean(confirmation)}
        onOpenChange={(open) => {
          if (!open && !isUpdating) {
            setConfirmation(null);
            setActionError("");
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <div
              className={`mx-auto mb-2 flex size-14 items-center justify-center rounded-full ring-8 ${
                confirmation?.type === "verification"
                  ? "bg-[#EAF3F3] text-[#2C706E] ring-[#EAF3F3]"
                  : confirmation?.value === "suspended"
                    ? "bg-rose-100 text-rose-700 ring-rose-50"
                    : "bg-emerald-100 text-emerald-700 ring-emerald-50"
              }`}
            >
              {confirmation?.type === "verification" ? (
                <ShieldCheck className="size-7" />
              ) : confirmation?.value === "suspended" ? (
                <UserRoundX className="size-7" />
              ) : (
                <CheckCircle2 className="size-7" />
              )}
            </div>

            <AlertDialogTitle className="text-center">
              {confirmation?.type === "verification"
                ? confirmation.value
                  ? "Enable verification badge?"
                  : "Disable verification badge?"
                : confirmation?.value === "suspended"
                  ? "Suspend doctor account?"
                  : "Reactivate doctor account?"}
            </AlertDialogTitle>

            <AlertDialogDescription className="text-center">
              Are you sure you want to continue for{" "}
              <span className="font-semibold text-[#16303F]">
                {actionDoctor?.user?.name || "this doctor"}
              </span>
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>

          {actionError && (
            <p
              role="alert"
              className="rounded-xl border border-red-200/70 bg-red-50 p-3 text-[13px] text-red-600"
            >
              {actionError}
            </p>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUpdating}>
              Cancel
            </AlertDialogCancel>

            <Button
              variant={
                confirmation?.type === "account" &&
                confirmation?.value === "suspended"
                  ? "destructive"
                  : "default"
              }
              disabled={isUpdating}
              onClick={handleAction}
              className="min-w-24"
            >
              {isUpdating && (
                <LoaderCircle className="size-4 animate-spin" />
              )}
              {isUpdating ? "Processing..." : "Confirm"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
    </MotionConfig>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string; dot: string }[];
  onChange: (value: string) => void;
}) {
  const selected = options.find((option) => option.value === value);

  return (
    <Select value={value} onValueChange={(next) => onChange(String(next))}>
      <SelectTrigger
        aria-label={label}
        className="w-full cursor-pointer"
      >
        <SelectValue>
          <span className="flex items-center gap-2">
            <span className={`size-2 rounded-full ${selected?.dot}`} />
            {selected?.label}
          </span>
        </SelectValue>
      </SelectTrigger>

      <SelectContent>
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            className="cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span className={`size-2 rounded-full ${option.dot}`} />
              {option.label}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function StatusBadge({ status }: { status: AdminManagedDoctor["status"] }) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <DashboardStatusBadge tone={config.tone} icon={Icon}>
      {config.label}
    </DashboardStatusBadge>
  );
}

function AccountBadge({
  status,
}: {
  status: AdminManagedDoctor["accountStatus"];
}) {
  const suspended = status === "suspended";

  return (
    <DashboardStatusBadge tone={suspended ? "danger" : "success"} dot>
      {suspended ? "Suspended" : "Active"}
    </DashboardStatusBadge>
  );
}

function VerificationBadge({ verified }: { verified: boolean }) {
  return (
    <DashboardStatusBadge
      tone={verified ? "success" : "neutral"}
      icon={BadgeCheck}
    >
      {verified ? "Verified" : "Not verified"}
    </DashboardStatusBadge>
  );
}

function DoctorIdentity({ doctor }: { doctor: AdminManagedDoctor }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar className="size-10 shrink-0 shadow-sm">
        <AvatarImage
          src={doctor.user?.image || undefined}
          alt={doctor.user?.name || "Doctor"}
          className="object-cover"
        />
        <AvatarFallback className="bg-gradient-to-br from-[#193F5B] to-[#2C706E] text-xs font-semibold text-white">
          {getInitials(doctor.user?.name)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0">
        <p className="flex items-center gap-1 truncate text-[13px] font-semibold text-[#16303F]">
          {doctor.user?.name || "Unknown doctor"}
          {doctor.isVerified && (
            <BadgeCheck className="size-4 shrink-0 text-emerald-600" />
          )}
        </p>
        <p className="truncate text-xs text-[#6B838E]">
          {doctor.user?.email || "No email available"}
        </p>
      </div>
    </div>
  );
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="flex gap-3 rounded-xl border border-[#EEF4F4] bg-white p-3 transition-colors hover:border-[#2C706E]/25 hover:bg-[#F7FBFB]">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF3F3] text-[#2C706E] ring-1 ring-[#2C706E]/10 ring-inset">
        <Icon className="size-4" />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-[#6B838E]">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-[#16303F]">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}
