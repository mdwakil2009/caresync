"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Banknote,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  GraduationCap,
  LoaderCircle,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Stethoscope,
  X,
  XCircle,
} from "lucide-react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import DashboardEmptyState from "@/components/dashboard/shared/DashboardEmptyState";
import DashboardSection from "@/components/dashboard/shared/DashboardSection";
import DashboardStatusBadge, {
  type DashboardStatusTone,
} from "@/components/dashboard/shared/DashboardStatusBadge";

import {
  getDoctorVerifications,
  getDoctorVerificationDetails,
  updateDoctorVerification,
} from "@/lib/actions/dashboard/doctor-verification.action";

import type { AdminDoctorVerificationResponse } from "@/types/dashboard/admin.types";

type DoctorStatus = "pending" | "approved" | "rejected";
type VerificationAction = "approve" | "reject";

const statusConfig: Record<
  DoctorStatus,
  { label: string; icon: React.ElementType; tone: DashboardStatusTone }
> = {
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
};

const statuses: DoctorStatus[] = ["pending", "approved", "rejected"];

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

const formatCurrency = (amount?: number) => {
  if (amount === undefined || amount === null || !Number.isFinite(amount)) {
    return "Not listed";
  }

  return `৳${amount.toLocaleString("en-BD")}`;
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

export default function DoctorVerificationContent() {
  const [activeStatus, setActiveStatus] = useState<DoctorStatus>("pending");
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");

  const [doctors, setDoctors] = useState<AdminDoctorVerificationResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] =
    useState<AdminDoctorVerificationResponse | null>(null);
  const [detailsError, setDetailsError] = useState("");
  const detailsRequest = useRef(0);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    doctor: AdminDoctorVerificationResponse;
    action: VerificationAction;
  } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let isActive = true;

    const loadDoctors = async () => {
      try {
        const result = await getDoctorVerifications(activeStatus);

        if (isActive) {
          setDoctors(result);
          setError("");
        }
      } catch (error) {
        if (isActive) {
          setError(
            getErrorMessage(error, "Failed to load doctor applications."),
          );
          setDoctors([]);
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    loadDoctors();

    return () => {
      isActive = false;
    };
  }, [activeStatus, reloadKey]);

  const reload = () => {
    setIsLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  const changeStatus = (status: DoctorStatus) => {
    if (status === activeStatus) return;

    setIsLoading(true);
    setError("");
    setDoctors([]);
    setQuery("");
    setActiveStatus(status);
  };

  const openDetails = async (doctorId: string) => {
    const requestId = ++detailsRequest.current;

    setSelectedDoctor(null);
    setDetailsError("");
    setIsDetailsOpen(true);

    try {
      const doctor = await getDoctorVerificationDetails(doctorId);
      // Ignore the response if the dialog was closed or another row opened
      if (requestId === detailsRequest.current) setSelectedDoctor(doctor);
    } catch (error) {
      if (requestId === detailsRequest.current) {
        setDetailsError(
          getErrorMessage(error, "Failed to load doctor details."),
        );
      }
    }
  };

  const closeDetails = () => {
    detailsRequest.current++;
    setIsDetailsOpen(false);
  };

  const openConfirmation = (
    doctor: AdminDoctorVerificationResponse,
    action: VerificationAction,
  ) => {
    closeDetails();
    setActionError("");
    setConfirmation({ doctor, action });
    setIsConfirmOpen(true);
  };

  const handleVerification = async () => {
    if (!confirmation) return;

    setIsUpdating(true);
    setActionError("");

    try {
      await updateDoctorVerification(
        confirmation.doctor.id,
        confirmation.action,
      );

      setIsConfirmOpen(false);
      reload();
    } catch (error) {
      setActionError(
        getErrorMessage(error, "Failed to update doctor verification."),
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const search = query.trim().toLowerCase();
  const visibleDoctors = search
    ? doctors.filter((doctor) =>
        [
          doctor.user?.name,
          doctor.user?.email,
          doctor.specialization,
          doctor.bmdcNumber,
        ].some((field) => field?.toLowerCase().includes(search)),
      )
    : doctors;

  const isApprove = confirmation?.action === "approve";

  const renderActions = (doctor: AdminDoctorVerificationResponse) => (
    <div className="flex items-center justify-end gap-1.5">
      <Button
        variant="outline"
        size="icon-sm"
        onClick={() => openDetails(doctor.id)}
        aria-label="View doctor details"
        title="View details"
      >
        <Eye className="size-4" />
      </Button>

      {doctor.status === "pending" && (
        <>
          <Button
            variant="default"
            size="icon-sm"
            onClick={() => openConfirmation(doctor, "approve")}
            aria-label="Approve doctor"
            title="Approve"
          >
            <Check className="size-4" />
          </Button>
          <Button
            variant="destructive"
            size="icon-sm"
            onClick={() => openConfirmation(doctor, "reject")}
            aria-label="Reject doctor"
            title="Reject"
          >
            <X className="size-4" />
          </Button>
        </>
      )}
    </div>
  );

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="cs-hero-mesh relative overflow-hidden rounded-3xl p-5 text-white shadow-[0_18px_44px_-24px_rgba(25,63,91,0.6)] sm:p-8">
        <div
          className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-[#8CC4C2]/25 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 ring-inset">
              <ShieldCheck className="size-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-[1.375rem] leading-tight font-bold tracking-[-0.025em] sm:text-[1.75rem]">
                Doctor Verification
              </h1>
              <p className="mt-1.5 text-[13px] leading-relaxed text-white/75 sm:text-sm">
                Review credentials and manage doctor applications.
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={reload}
            disabled={isLoading}
          >
            <RefreshCw
              className={`size-4 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>
      </div>

      {/* Tabs and search */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs
          value={activeStatus}
          onValueChange={(value) => changeStatus(value as DoctorStatus)}
        >
          <TabsList className="w-full md:w-auto">
            {statuses.map((status) => {
              const { label, icon: Icon } = statusConfig[status];

              return (
                <TabsTrigger
                  key={status}
                  value={status}
                  className="flex-1 gap-2 px-3 sm:flex-none sm:px-4"
                >
                  <Icon className="size-4" />
                  {label}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>

        <div className="relative w-full md:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#8AA0AA]"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, email, BMDC..."
            aria-label="Search applications"
            className="h-11 pl-10"
          />
        </div>
      </div>

      {/* Load error */}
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

      {/* Applications */}
      <DashboardSection
        title={`${statusConfig[activeStatus].label} Applications`}
        description={
          isLoading
            ? "Loading applications..."
            : `${visibleDoctors.length} application${visibleDoctors.length === 1 ? "" : "s"} found`
        }
        icon={Stethoscope}
        iconTone="brand"
        contentClassName="p-0"
        action={<StatusBadge status={activeStatus} />}
      >

        {isLoading ? (
          <div className="space-y-4 p-5">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="flex items-center gap-4">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-9 w-24 rounded-lg" />
              </div>
            ))}
          </div>
        ) : visibleDoctors.length === 0 ? (
          <div className="p-5">
            <DashboardEmptyState
              icon={Stethoscope}
              title={
                error
                  ? "Unable to display applications"
                  : search
                    ? "No matching applications"
                    : `No ${activeStatus} applications`
              }
              description={
                error
                  ? "Please try again."
                  : search
                    ? "Try a different name, email or BMDC number."
                    : "Doctor applications with this status will appear here."
              }
              className="border-0"
            />
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto cs-scroll md:block">
              <Table className="min-w-[720px]">
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    {[
                      "Doctor",
                      "Specialization",
                      "BMDC Number",
                      "Submitted",
                      "Status",
                    ].map((heading) => (
                      <TableHead key={heading} className="h-11 px-5">
                        {heading}
                      </TableHead>
                    ))}
                    <TableHead className="h-11 px-5 text-right">
                      Action
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {visibleDoctors.map((doctor) => (
                    <TableRow key={doctor.id}>
                      <TableCell className="px-5 py-4">
                        <DoctorIdentity doctor={doctor} />
                      </TableCell>
                      <TableCell className="px-5 text-[#5C7482]">
                        {doctor.specialization || "Not provided"}
                      </TableCell>
                      <TableCell className="px-5 font-mono text-xs text-[#5C7482]">
                        {doctor.bmdcNumber || "Not provided"}
                      </TableCell>
                      <TableCell className="px-5 text-xs text-[#6B838E] tabular-nums">
                        {formatDate(doctor.createdAt)}
                      </TableCell>
                      <TableCell className="px-5">
                        <StatusBadge status={doctor.status} />
                      </TableCell>
                      <TableCell className="px-5">
                        {renderActions(doctor)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile list */}
            <ul className="divide-y divide-[#EEF4F4] md:hidden">
              {visibleDoctors.map((doctor) => (
                <li
                  key={doctor.id}
                  className="space-y-3 p-4 transition-colors hover:bg-[#F7FBFB]"
                >
                  <DoctorIdentity doctor={doctor} />
                  <p className="text-xs text-[#6B838E]">
                    {doctor.specialization || "Not provided"} · BMDC{" "}
                    {doctor.bmdcNumber || "N/A"} ·{" "}
                    {formatDate(doctor.createdAt)}
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <StatusBadge status={doctor.status} />
                    {renderActions(doctor)}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </DashboardSection>

      {/* Details dialog */}
      <Dialog
        open={isDetailsOpen}
        onOpenChange={(open) => {
          if (!open) closeDetails();
        }}
      >
        <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="border-b border-[#EEF4F4] px-5 py-4 pr-12 text-left sm:px-6">
            <DialogTitle>
              Doctor Application Details
            </DialogTitle>
            <DialogDescription>
              Professional information and application status
            </DialogDescription>
          </DialogHeader>

          {detailsError ? (
            <p role="alert" className="m-5 rounded-xl border border-red-200/70 bg-red-50 p-4 text-sm text-red-600 sm:m-6">
              {detailsError}
            </p>
          ) : !selectedDoctor ? (
            <div className="space-y-4 p-5 sm:p-6">
              <Skeleton className="h-20 w-full rounded-2xl" />
              <div className="grid gap-3 sm:grid-cols-2">
                {[0, 1, 2, 3, 4, 5].map((item) => (
                  <Skeleton key={item} className="h-16 rounded-xl" />
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="min-h-0 space-y-6 overflow-y-auto cs-scroll p-5 sm:p-6">
                <div className="flex flex-col gap-4 rounded-2xl border border-[#2C706E]/15 bg-gradient-to-br from-[#EAF3F3] to-[#F7FBFB] p-4 sm:flex-row sm:items-center">
                  <Avatar className="size-16 border-2 border-white shadow-sm ring-1 ring-[#2C706E]/15">
                    <AvatarFallback className="bg-gradient-to-br from-[#193F5B] to-[#2C706E] text-lg font-semibold text-white">
                      {getInitials(selectedDoctor.user?.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-semibold tracking-tight text-[#16303F]">
                      {selectedDoctor.user?.name || "Unknown doctor"}
                    </h3>
                    <p className="break-all text-sm text-[#5C7482]">
                      {selectedDoctor.user?.email || "No email available"}
                    </p>
                  </div>
                  <StatusBadge status={selectedDoctor.status} />
                </div>

                <section>
                  <h3 className="mb-3 text-[13px] font-semibold text-[#16303F]">
                    Professional Information
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <DetailItem icon={GraduationCap} label="Degree" value={selectedDoctor.degree} />
                    <DetailItem icon={Stethoscope} label="Specialization" value={selectedDoctor.specialization} />
                    <DetailItem icon={BadgeCheck} label="BMDC Number" value={selectedDoctor.bmdcNumber} />
                    <DetailItem icon={Clock3} label="Experience" value={`${selectedDoctor.experience ?? 0} years`} />
                    <DetailItem icon={Banknote} label="Consultation Fee" value={formatCurrency(selectedDoctor.consultationFee)} />
                    <DetailItem icon={CalendarDays} label="Application Date" value={formatDate(selectedDoctor.createdAt)} />
                    <DetailItem icon={Building2} label="Clinic" value={selectedDoctor.clinicName} />
                    <DetailItem icon={MapPin} label="Clinic Address" value={selectedDoctor.clinicAddress} />
                  </div>
                </section>

                <section>
                  <h3 className="mb-2 text-[13px] font-semibold text-[#16303F]">
                    Professional Bio
                  </h3>
                  <p className="whitespace-pre-line rounded-xl border border-[#EEF4F4] bg-[#F6FAFA] p-4 text-sm leading-relaxed text-[#5C7482]">
                    {selectedDoctor.bio || "No biography provided."}
                  </p>
                </section>
              </div>

              {selectedDoctor.status === "pending" && (
                <div className="flex flex-col-reverse gap-3 border-t border-[#EEF4F4] bg-[#F8FBFB] px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                  <Button
                    variant="destructive"
                    onClick={() => openConfirmation(selectedDoctor, "reject")}
                    className="h-10 px-4"
                  >
                    <X className="size-4" />
                    Reject Application
                  </Button>
                  <Button
                    onClick={() => openConfirmation(selectedDoctor, "approve")}
                    className="h-10 px-4"
                  >
                    <Check className="size-4" />
                    Approve Doctor
                  </Button>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Approve / Reject alert dialog */}
      <AlertDialog
        open={isConfirmOpen}
        onOpenChange={(open) => {
          if (!isUpdating) setIsConfirmOpen(open);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <div
              className={`mx-auto mb-2 flex size-14 items-center justify-center rounded-full ring-8 ${
                isApprove
                  ? "bg-emerald-100 text-emerald-700 ring-emerald-50"
                  : "bg-rose-100 text-rose-700 ring-rose-50"
              }`}
            >
              {isApprove ? (
                <ShieldCheck className="size-7" />
              ) : (
                <XCircle className="size-7" />
              )}
            </div>
            <AlertDialogTitle className="text-center">
              {isApprove
                ? "Approve doctor application?"
                : "Reject doctor application?"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Are you sure you want to {isApprove ? "approve" : "reject"} the
              application of{" "}
              <span className="font-semibold text-[#16303F]">
                {confirmation?.doctor.user?.name || "this doctor"}
              </span>
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>

          {confirmation?.doctor.bmdcNumber && (
            <p className="rounded-xl border border-[#E2ECEC] bg-[#F6FAFA] p-3 text-center text-sm text-[#5C7482]">
              BMDC Number:{" "}
              <span className="font-mono font-semibold text-[#16303F]">
                {confirmation.doctor.bmdcNumber}
              </span>
            </p>
          )}

          {actionError && (
            <p role="alert" className="rounded-xl border border-red-200/70 bg-red-50 p-3 text-sm text-red-600">
              {actionError}
            </p>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUpdating}>Cancel</AlertDialogCancel>
            {/* A plain Button keeps the dialog open while the request runs */}
            <Button
              variant={isApprove ? "default" : "destructive"}
              disabled={isUpdating}
              onClick={handleVerification}
              className="min-w-32"
            >
              {isUpdating && <LoaderCircle className="size-4 animate-spin" />}
              {isUpdating
                ? "Processing..."
                : isApprove
                  ? "Confirm Approval"
                  : "Confirm Rejection"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatusBadge({ status }: { status: DoctorStatus }) {
  const { label, tone } = statusConfig[status];

  return (
    <DashboardStatusBadge tone={tone} dot>
      {label}
    </DashboardStatusBadge>
  );
}

function DoctorIdentity({
  doctor,
}: {
  doctor: AdminDoctorVerificationResponse;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar className="size-10 shrink-0 shadow-sm">
        <AvatarFallback className="bg-gradient-to-br from-[#193F5B] to-[#2C706E] text-xs font-semibold text-white">
          {getInitials(doctor.user?.name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="truncate text-[13px] font-semibold text-[#16303F]">
          {doctor.user?.name || "Unknown doctor"}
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
