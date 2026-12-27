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
  { label: string; icon: React.ElementType; badge: string; dot: string }
> = {
  pending: {
    label: "Pending",
    icon: Clock3,
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    badge: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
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
    <div className="flex items-center justify-end gap-2">
      <Button
        variant="outline"
        size="icon"
        onClick={() => openDetails(doctor.id)}
        aria-label="View doctor details"
        title="View details"
        className="rounded-lg text-slate-600 hover:border-brand/30 hover:bg-brand/5 hover:text-brand"
      >
        <Eye className="size-4" />
      </Button>

      {doctor.status === "pending" && (
        <>
          <Button
            variant="outline"
            size="icon"
            onClick={() => openConfirmation(doctor, "approve")}
            aria-label="Approve doctor"
            title="Approve"
            className="rounded-lg border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
          >
            <Check className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => openConfirmation(doctor, "reject")}
            aria-label="Reject doctor"
            title="Reject"
            className="rounded-lg border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white"
          >
            <X className="size-4" />
          </Button>
        </>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-brand/30 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
              <ShieldCheck className="size-6" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                Doctor Verification
              </h1>
              <p className="mt-1 text-sm text-slate-300">
                Review credentials and manage doctor applications.
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={reload}
            disabled={isLoading}
            className="h-10 rounded-xl border-white/20 bg-white/10 px-4 text-white hover:bg-white/20 hover:text-white"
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
          <TabsList className="w-full rounded-xl bg-slate-100 p-1 group-data-horizontal/tabs:h-11 md:w-auto">
            {statuses.map((status) => {
              const { label, icon: Icon } = statusConfig[status];

              return (
                <TabsTrigger
                  key={status}
                  value={status}
                  className="gap-2 rounded-lg px-4"
                >
                  <Icon className="size-4" />
                  {label}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>

        <div className="relative w-full md:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, email, BMDC..."
            aria-label="Search applications"
            className="h-11 rounded-xl bg-white pl-9"
          />
        </div>
      </div>

      {/* Load error */}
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

      {/* Applications */}
      <Card className="gap-0 overflow-hidden rounded-2xl border-slate-200 bg-white py-0 shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">
              {statusConfig[activeStatus].label} Applications
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {isLoading
                ? "Loading applications..."
                : `${visibleDoctors.length} application${visibleDoctors.length === 1 ? "" : "s"} found`}
            </p>
          </div>
          <StatusBadge status={activeStatus} />
        </div>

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
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Stethoscope className="size-7" />
            </div>
            <h3 className="text-sm font-semibold text-slate-800">
              {error
                ? "Unable to display applications"
                : search
                  ? "No matching applications"
                  : `No ${activeStatus} applications`}
            </h3>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
              {error
                ? "Please try again."
                : search
                  ? "Try a different name, email or BMDC number."
                  : "Doctor applications with this status will appear here."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block">
              <Table>
                <TableHeader className="bg-slate-50/80">
                  <TableRow className="hover:bg-transparent">
                    {[
                      "Doctor",
                      "Specialization",
                      "BMDC Number",
                      "Submitted",
                      "Status",
                    ].map((heading) => (
                      <TableHead
                        key={heading}
                        className="h-11 px-5 text-xs font-semibold uppercase tracking-wide text-slate-500"
                      >
                        {heading}
                      </TableHead>
                    ))}
                    <TableHead className="h-11 px-5 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Action
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {visibleDoctors.map((doctor) => (
                    <TableRow key={doctor.id} className="hover:bg-slate-50/70">
                      <TableCell className="px-5 py-4">
                        <DoctorIdentity doctor={doctor} />
                      </TableCell>
                      <TableCell className="px-5 text-slate-600">
                        {doctor.specialization || "Not provided"}
                      </TableCell>
                      <TableCell className="px-5 font-mono text-xs text-slate-600">
                        {doctor.bmdcNumber || "Not provided"}
                      </TableCell>
                      <TableCell className="px-5 text-slate-500">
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
            <ul className="divide-y divide-slate-100 md:hidden">
              {visibleDoctors.map((doctor) => (
                <li key={doctor.id} className="space-y-3 p-4">
                  <DoctorIdentity doctor={doctor} />
                  <p className="text-xs text-slate-500">
                    {doctor.specialization || "Not provided"} · BMDC{" "}
                    {doctor.bmdcNumber || "N/A"} ·{" "}
                    {formatDate(doctor.createdAt)}
                  </p>
                  <div className="flex items-center justify-between">
                    <StatusBadge status={doctor.status} />
                    {renderActions(doctor)}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      {/* Details dialog */}
      <Dialog
        open={isDetailsOpen}
        onOpenChange={(open) => {
          if (!open) closeDetails();
        }}
      >
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-2xl bg-white p-0 sm:max-w-2xl">
          <DialogHeader className="border-b border-slate-100 px-6 py-4 text-left">
            <DialogTitle className="text-slate-900">
              Doctor Application Details
            </DialogTitle>
            <DialogDescription>
              Professional information and application status
            </DialogDescription>
          </DialogHeader>

          {detailsError ? (
            <p role="alert" className="m-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
              {detailsError}
            </p>
          ) : !selectedDoctor ? (
            <div className="space-y-4 p-6">
              <Skeleton className="h-20 w-full rounded-2xl" />
              <div className="grid gap-3 sm:grid-cols-2">
                {[0, 1, 2, 3, 4, 5].map((item) => (
                  <Skeleton key={item} className="h-16 rounded-xl" />
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="min-h-0 space-y-6 overflow-y-auto p-6">
                <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-gradient-to-br from-brand/10 to-transparent p-4 sm:flex-row sm:items-center">
                  <Avatar className="size-16">
                    <AvatarFallback className="bg-white text-lg font-semibold text-brand">
                      {getInitials(selectedDoctor.user?.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-semibold text-slate-900">
                      {selectedDoctor.user?.name || "Unknown doctor"}
                    </h3>
                    <p className="break-all text-sm text-slate-500">
                      {selectedDoctor.user?.email || "No email available"}
                    </p>
                  </div>
                  <StatusBadge status={selectedDoctor.status} />
                </div>

                <section>
                  <h3 className="mb-3 text-sm font-semibold text-slate-900">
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
                  <h3 className="mb-2 text-sm font-semibold text-slate-900">
                    Professional Bio
                  </h3>
                  <p className="whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
                    {selectedDoctor.bio || "No biography provided."}
                  </p>
                </section>
              </div>

              {selectedDoctor.status === "pending" && (
                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4 sm:flex-row sm:justify-end">
                  <Button
                    variant="outline"
                    onClick={() => openConfirmation(selectedDoctor, "reject")}
                    className="h-10 rounded-lg border-rose-200 px-4 text-rose-700 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <X className="size-4" />
                    Reject Application
                  </Button>
                  <Button
                    onClick={() => openConfirmation(selectedDoctor, "approve")}
                    className="h-10 rounded-lg bg-brand px-4 text-white hover:bg-brand-dark"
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
        <AlertDialogContent className="rounded-2xl bg-white">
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
            <AlertDialogTitle className="text-center text-slate-900">
              {isApprove
                ? "Approve doctor application?"
                : "Reject doctor application?"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Are you sure you want to {isApprove ? "approve" : "reject"} the
              application of{" "}
              <span className="font-semibold text-slate-800">
                {confirmation?.doctor.user?.name || "this doctor"}
              </span>
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>

          {confirmation?.doctor.bmdcNumber && (
            <p className="rounded-xl bg-slate-50 p-3 text-center text-sm text-slate-600">
              BMDC Number:{" "}
              <span className="font-mono font-semibold text-slate-900">
                {confirmation.doctor.bmdcNumber}
              </span>
            </p>
          )}

          {actionError && (
            <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
              {actionError}
            </p>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUpdating}>Cancel</AlertDialogCancel>
            {/* A plain Button keeps the dialog open while the request runs */}
            <Button
              disabled={isUpdating}
              onClick={handleVerification}
              className={`text-white ${
                isApprove
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-rose-600 hover:bg-rose-700"
              }`}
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
  const { label, badge, dot } = statusConfig[status];

  return (
    <Badge variant="outline" className={`w-fit gap-1.5 px-2.5 py-1 ${badge}`}>
      <span className={`size-1.5 rounded-full ${dot}`} />
      {label}
    </Badge>
  );
}

function DoctorIdentity({
  doctor,
}: {
  doctor: AdminDoctorVerificationResponse;
}) {
  return (
    <div className="flex items-center gap-3">
      <Avatar className="size-10">
        <AvatarFallback className="bg-brand/10 text-sm font-semibold text-brand">
          {getInitials(doctor.user?.name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="truncate font-medium text-slate-900">
          {doctor.user?.name || "Unknown doctor"}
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
    <div className="flex gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-brand/30">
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
