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
import { Card } from "@/components/ui/card";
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
    badge: "border-amber-200 bg-amber-50 text-amber-700",
  },
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    badge: "border-rose-200 bg-rose-50 text-rose-700",
  },
};

const doctorStatusOptions = [
  { value: "all", label: "All doctor statuses", dot: "bg-slate-400" },
  { value: "pending", label: "Pending", dot: "bg-amber-500" },
  { value: "approved", label: "Approved", dot: "bg-emerald-500" },
  { value: "rejected", label: "Rejected", dot: "bg-rose-500" },
];

const accountStatusOptions = [
  { value: "all", label: "All account statuses", dot: "bg-slate-400" },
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
        size="icon"
        onClick={() => openDetails(doctor)}
        aria-label="View doctor details"
        title="View details"
        className="size-8 rounded-lg border-slate-200 text-slate-600 transition-all hover:border-brand/40 hover:bg-brand/10 hover:text-brand focus-visible:ring-2 focus-visible:ring-brand/30"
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
      style: "bg-brand/10 text-brand",
    },
    {
      label: "Pending review",
      value: doctors.filter((d) => d.status === "pending").length,
      icon: Clock3,
      style: "bg-amber-50 text-amber-600",
    },
    {
      label: "Verified",
      value: doctors.filter((d) => d.isVerified).length,
      icon: BadgeCheck,
      style: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Suspended",
      value: doctors.filter((d) => d.accountStatus === "suspended").length,
      icon: UserRoundX,
      style: "bg-rose-50 text-rose-600",
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="space-y-4 pb-6"
    >
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <motion.div
          aria-hidden
          animate={{ x: [0, 30, 0], y: [0, 16, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-brand/15 blur-3xl"
        />
        <motion.div
          aria-hidden
          animate={{ x: [0, -24, 0], y: [0, -12, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-20 left-1/4 size-48 rounded-full bg-sky-200/40 blur-3xl"
        />

        <div className="relative flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-white/70 px-2 py-0.5 text-[11px]">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-1.5 rounded-full bg-brand" />
              </span>
              <span className="text-[10px] font-semibold tracking-widest text-brand">
                ADMIN CONTROL CENTER
              </span>
            </div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900">
              Manage Doctors
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Manage doctor profiles, verification and account access.
            </p>
          </div>

          <Button
            onClick={reload}
            disabled={isLoading}
            className="h-9 self-start rounded-lg bg-brand px-3.5 text-white shadow-md shadow-brand/25 hover:bg-brand/90 sm:self-center"
          >
            <RefreshCw
              className={`size-4 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary (counts follow the current search and filters) */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {summary.map(({ label, value, icon: Icon, style }, index) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.07 }}
            whileHover={{ y: -4 }}
            className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm transition-shadow hover:shadow-lg hover:shadow-slate-200/70"
          >
            <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${style}`}>
              <Icon className="size-4" />
            </div>
            <div>
              {isLoading ? (
                <Skeleton className="h-6 w-8" />
              ) : (
                <p className="text-lg font-semibold leading-6 text-slate-900">
                  {value}
                </p>
              )}
              <p className="text-[11px] text-slate-500">{label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <Card className="gap-0 rounded-2xl border-slate-200 bg-white p-3 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1fr_210px_210px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email, specialization, BMDC..."
              aria-label="Search doctors"
              className="h-9 rounded-lg border-slate-200 bg-slate-50/50 pl-9 text-sm transition-colors placeholder:text-slate-400 hover:border-brand/40 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/20"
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
            className="mt-3 w-fit rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="size-4" />
            Clear filters
          </Button>
        )}
      </Card>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-center gap-2 text-sm text-rose-700">
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </p>

          <Button variant="outline" size="sm" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      {/* Doctors table */}
      <Card className="gap-0 overflow-hidden rounded-2xl border-slate-200 bg-white py-0 shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <div className="border-l-4 border-brand pl-3">
            <h2 className="text-sm font-semibold text-slate-900">
              All Doctors
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {isLoading
                ? "Loading doctors..."
                : `${doctors.length} doctor${doctors.length === 1 ? "" : "s"} found`}
            </p>
          </div>

          <Badge
            variant="outline"
            className="gap-1.5 border-brand/20 bg-brand/5 px-3 py-1 text-brand"
          >
            <UserRound className="size-3.5" />
            Doctor Management
          </Badge>
        </div>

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
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
              <Stethoscope className="size-7" />
            </div>

            <h3 className="text-sm font-semibold text-slate-800">
              {error
                ? "Unable to display doctors"
                : "No doctors found"}
            </h3>

            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
              {error
                ? "Please try again."
                : "Try changing your search or filters."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-[13px]">
                <thead className="bg-slate-50/80">
                  <tr className="border-b border-slate-100">
                    {[
                      "Doctor",
                      "Specialization",
                      "Doctor Status",
                      "Account",
                      "Verification",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="h-9 px-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                      >
                        {heading}
                      </th>
                    ))}
                    <th className="h-9 px-4 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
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
                      className="border-b border-slate-100 transition-colors last:border-0 hover:bg-brand/5"
                    >
                      <td className="px-4 py-2.5">
                        <DoctorIdentity doctor={doctor} />
                      </td>

                      <td className="px-4 text-slate-600">
                        {doctor.specialization || "Not provided"}
                      </td>

                      <td className="px-4">
                        <StatusBadge status={doctor.status} />
                      </td>

                      <td className="px-4">
                        <AccountBadge status={doctor.accountStatus} />
                      </td>

                      <td className="px-4">
                        <VerificationBadge verified={doctor.isVerified} />
                      </td>

                      <td className="px-4">
                        {renderDoctorActions(doctor)}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile list */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {doctors.map((doctor) => (
                <li
                  key={doctor.id}
                  className="space-y-3 p-4 transition-colors hover:bg-slate-50/70"
                >
                  <DoctorIdentity doctor={doctor} />

                  <p className="text-xs text-slate-500">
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
      </Card>

      {/* Doctor details dialog */}
      <Dialog
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
      >
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-2xl border-slate-200 bg-white p-0 sm:max-w-2xl">
          <DialogHeader className="border-b border-slate-100 px-6 py-4 text-left">
            <DialogTitle className="text-slate-900">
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
            <div className="min-h-0 space-y-6 overflow-y-auto p-6">
              {/* Identity */}
              <div className="flex flex-col gap-4 rounded-2xl border border-brand/15 bg-gradient-to-br from-brand/10 to-transparent p-4 sm:flex-row sm:items-center">
                <Avatar className="size-16 border-2 border-white shadow-sm ring-1 ring-brand/20">
                  <AvatarImage
                    src={selectedDoctor.user?.image || undefined}
                    alt={selectedDoctor.user?.name || "Doctor"}
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-white text-lg font-semibold text-brand">
                    {getInitials(selectedDoctor.user?.name)}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold text-slate-900">
                      {selectedDoctor.user?.name || "Unknown doctor"}
                    </h3>
                    {selectedDoctor.isVerified && (
                      <BadgeCheck className="size-5 text-emerald-600" />
                    )}
                  </div>

                  <p className="break-all text-sm text-slate-500">
                    {selectedDoctor.user?.email || "No email available"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Joined {formatDate(selectedDoctor.createdAt)}
                  </p>
                </div>
              </div>

              {/* Status */}
              <section>
                <h3 className="mb-3 text-sm font-semibold text-slate-900">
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
                <h3 className="mb-3 text-sm font-semibold text-slate-900">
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
                <h3 className="mb-2 text-sm font-semibold text-slate-900">
                  Professional Bio
                </h3>

                <p className="whitespace-pre-line rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-600">
                  {selectedDoctor.bio || "No biography provided."}
                </p>
              </section>

              {/* Management actions */}
              <section>
                <h3 className="mb-3 text-sm font-semibold text-slate-900">
                  Manage Doctor
                </h3>

                <div className="space-y-3 rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        Verification Badge
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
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
                        className="rounded-lg border-brand/30 text-brand hover:bg-brand/10 hover:text-brand"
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

                  <div className="border-t border-slate-100" />

                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        Account Access
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Suspend or reactivate this doctor account.
                      </p>
                    </div>

                    <Button
                      variant="outline"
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
                      className={
                        selectedDoctor.accountStatus === "suspended"
                          ? "rounded-lg border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          : "rounded-lg border-rose-200 text-rose-700 hover:bg-rose-50"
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
        <AlertDialogContent className="rounded-2xl border-slate-200 bg-white">
          <AlertDialogHeader>
            <div
              className={`mx-auto mb-2 flex size-14 items-center justify-center rounded-full ring-8 ${
                confirmation?.type === "verification"
                  ? "bg-brand/10 text-brand ring-brand/5"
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

            <AlertDialogTitle className="text-center text-slate-900">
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
              <span className="font-semibold text-slate-800">
                {actionDoctor?.user?.name || "this doctor"}
              </span>
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>

          {actionError && (
            <p
              role="alert"
              className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
            >
              {actionError}
            </p>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUpdating}>
              Cancel
            </AlertDialogCancel>

            <Button
              disabled={isUpdating}
              onClick={handleAction}
              className={`text-white ${
                confirmation?.type === "verification"
                  ? "bg-brand hover:bg-brand/90"
                  : confirmation?.value === "suspended"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
              }`}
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
        className="w-full cursor-pointer rounded-xl border-slate-200 bg-slate-50/50 px-3 text-slate-700 hover:border-brand/50 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/20 data-[size=default]:h-9"
      >
        <SelectValue>
          <span className="flex items-center gap-2">
            <span className={`size-2 rounded-full ${selected?.dot}`} />
            {selected?.label}
          </span>
        </SelectValue>
      </SelectTrigger>

      <SelectContent className="rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            className="cursor-pointer rounded-lg py-2.5 text-slate-700 focus:bg-slate-100 focus:text-slate-900 focus:**:text-slate-900 data-highlighted:bg-slate-100 data-highlighted:text-slate-900"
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
    <Badge
      variant="outline"
      className={`w-fit gap-1.5 px-2 py-0.5 text-[11px] ${config.badge}`}
    >
      <Icon className="size-3.5" />
      {config.label}
    </Badge>
  );
}

function AccountBadge({
  status,
}: {
  status: AdminManagedDoctor["accountStatus"];
}) {
  const suspended = status === "suspended";

  return (
    <Badge
      variant="outline"
      className={
        suspended
          ? "w-fit gap-1.5 border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] text-rose-700"
          : "w-fit gap-1.5 border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-700"
      }
    >
      <span
        className={`size-1.5 rounded-full ${
          suspended ? "bg-rose-500" : "bg-emerald-500"
        }`}
      />
      {suspended ? "Suspended" : "Active"}
    </Badge>
  );
}

function VerificationBadge({ verified }: { verified: boolean }) {
  return (
    <Badge
      variant="outline"
      className={
        verified
          ? "w-fit gap-1.5 border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-700"
          : "w-fit gap-1.5 border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-500"
      }
    >
      <BadgeCheck className="size-3.5" />
      {verified ? "Verified" : "Not verified"}
    </Badge>
  );
}

function DoctorIdentity({ doctor }: { doctor: AdminManagedDoctor }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar className="size-8 shrink-0 border border-slate-200 shadow-sm">
        <AvatarImage
          src={doctor.user?.image || undefined}
          alt={doctor.user?.name || "Doctor"}
          className="object-cover"
        />
        <AvatarFallback className="bg-brand/10 text-sm font-semibold text-brand">
          {getInitials(doctor.user?.name)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0">
        <p className="flex items-center gap-1 truncate font-medium text-slate-900">
          {doctor.user?.name || "Unknown doctor"}
          {doctor.isVerified && (
            <BadgeCheck className="size-4 shrink-0 text-emerald-600" />
          )}
        </p>
        <p className="truncate text-xs text-slate-500">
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
    <div className="flex gap-3 rounded-xl border border-slate-100 p-3 transition-colors hover:border-brand/30 hover:bg-brand/5">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
        <Icon className="size-4" />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-slate-800">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}
