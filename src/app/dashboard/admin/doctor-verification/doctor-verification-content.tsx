
"use client";

import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  Check,
  Clock3,
  Eye,
  GraduationCap,
  LoaderCircle,
  MapPin,
  RefreshCw,
  Stethoscope,
  X,
} from "lucide-react";

import {
  getDoctorVerifications,
  getDoctorVerificationDetails,
  updateDoctorVerification,
} from "@/lib/actions/dashboard/doctor-verification.action";

import type {
  AdminDoctorVerificationResponse,
} from "@/types/dashboard/admin.types";

type DoctorStatus = "pending" | "approved" | "rejected";
type VerificationAction = "approve" | "reject";

const statusTabs: {
  label: string;
  value: DoctorStatus;
}[] = [
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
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

const formatCurrency = (amount?: number) => {
  if (amount === undefined || !Number.isFinite(amount)) {
    return "Not listed";
  }

  return `৳${amount.toLocaleString("en-BD")}`;
};

const statusStyles: Record<DoctorStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200",
};

export default function DoctorVerificationContent() {
  const [activeStatus, setActiveStatus] =
    useState<DoctorStatus>("pending");

  const [doctors, setDoctors] = useState<
    AdminDoctorVerificationResponse[]
  >([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedDoctor, setSelectedDoctor] =
    useState<AdminDoctorVerificationResponse | null>(null);

  const [isDetailsLoading, setIsDetailsLoading] = useState(false);

  const [confirmation, setConfirmation] = useState<{
    doctor: AdminDoctorVerificationResponse;
    action: VerificationAction;
  } | null>(null);

  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let isActive = true;

    const loadDoctors = async () => {
      setIsLoading(true);
      setError("");

      try {
        const result = await getDoctorVerifications(activeStatus);

        if (isActive) {
          setDoctors(result);
        }
      } catch (error) {
        if (isActive) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to load doctor applications.",
          );
          setDoctors([]);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadDoctors();

    return () => {
      isActive = false;
    };
  }, [activeStatus]);

  const handleViewDetails = async (doctorId: string) => {
    setIsDetailsLoading(true);
    setActionError("");

    try {
      const doctor = await getDoctorVerificationDetails(doctorId);
      setSelectedDoctor(doctor);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Failed to load doctor details.",
      );
    } finally {
      setIsDetailsLoading(false);
    }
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

      const updatedDoctors =
        await getDoctorVerifications(activeStatus);

      setDoctors(updatedDoctors);
      setConfirmation(null);

      if (selectedDoctor?.id === confirmation.doctor.id) {
        setSelectedDoctor(null);
      }
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Failed to update doctor verification.",
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRefresh = async () => {
    setIsLoading(true);
    setError("");

    try {
      const result = await getDoctorVerifications(activeStatus);
      setDoctors(result);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to load doctor applications.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <BadgeCheck className="size-5" />
            </div>

            <div>
              <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                Doctor Verification
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Review and manage doctor applications.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isLoading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            className={`size-4 ${isLoading ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setActiveStatus(tab.value);
              setSelectedDoctor(null);
              setActionError("");
            }}
            className={`relative px-4 py-3 text-sm font-medium transition ${
              activeStatus === tab.value
                ? "text-brand"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {tab.label}

            {activeStatus === tab.value && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-brand" />
            )}
          </button>
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-rose-700">{error}</p>

          <button
            type="button"
            onClick={handleRefresh}
            className="text-sm font-semibold text-rose-700 hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Action Error */}
      {actionError && !selectedDoctor && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {actionError}
        </div>
      )}

      {/* Doctor Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              {statusTabs.find((tab) => tab.value === activeStatus)?.label}{" "}
              Applications
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {isLoading
                ? "Loading applications..."
                : `${doctors.length} application${doctors.length === 1 ? "" : "s"} found`}
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${statusStyles[activeStatus]}`}
          >
            {activeStatus}
          </span>
        </div>

        {isLoading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <LoaderCircle className="size-7 animate-spin text-brand" />
            <p className="text-sm text-slate-500">
              Loading doctor applications...
            </p>
          </div>
        ) : error ? (
          <div className="flex min-h-52 items-center justify-center px-5 text-sm text-slate-500">
            Unable to display doctor applications.
          </div>
        ) : doctors.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Stethoscope className="size-6" />
            </div>

            <h3 className="text-sm font-semibold text-slate-800">
              No {activeStatus} applications
            </h3>

            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
              Doctor applications with this status will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">Doctor</th>
                  <th className="px-5 py-3">Specialization</th>
                  <th className="px-5 py-3">BMDC Number</th>
                  <th className="px-5 py-3">Submitted</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {doctors.map((doctor) => (
                  <tr
                    key={doctor.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4">
                      <div className="font-medium text-slate-800">
                        {doctor.user?.name || "Unknown doctor"}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {doctor.user?.email || "No email available"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {doctor.specialization || "Not provided"}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {doctor.bmdcNumber || "Not provided"}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-500">
                      {formatDate(doctor.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${statusStyles[doctor.status]}`}
                      >
                        {doctor.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleViewDetails(doctor.id)}
                          disabled={isDetailsLoading}
                          className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-brand/30 hover:bg-brand/5 hover:text-brand disabled:opacity-50"
                          aria-label="View doctor details"
                        >
                          {isDetailsLoading ? (
                            <LoaderCircle className="size-4 animate-spin" />
                          ) : (
                            <Eye className="size-4" />
                          )}
                        </button>

                        {doctor.status === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmation({
                                  doctor,
                                  action: "approve",
                                })
                              }
                              className="inline-flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
                              aria-label="Approve doctor"
                            >
                              <Check className="size-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setConfirmation({
                                  doctor,
                                  action: "reject",
                                })
                              }
                              className="inline-flex size-9 items-center justify-center rounded-lg bg-rose-50 text-rose-700 transition hover:bg-rose-100"
                              aria-label="Reject doctor"
                            >
                              <X className="size-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Doctor Details Modal */}
      {(selectedDoctor || isDetailsLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Doctor Application Details
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Professional information and application status
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDoctor(null)}
                className="flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close details"
              >
                <X className="size-5" />
              </button>
            </div>

            {isDetailsLoading ? (
              <div className="flex min-h-60 items-center justify-center">
                <LoaderCircle className="size-7 animate-spin text-brand" />
              </div>
            ) : selectedDoctor ? (
              <div className="space-y-6 p-5">
                {actionError && (
                  <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                    {actionError}
                  </p>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                    <Stethoscope className="size-7" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-slate-900">
                      {selectedDoctor.user?.name || "Unknown doctor"}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {selectedDoctor.user?.email || "No email available"}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ring-1 ${statusStyles[selectedDoctor.status]}`}
                  >
                    {selectedDoctor.status}
                  </span>
                </div>

                <div>
                  <h3 className="mb-3 text-sm font-semibold text-slate-900">
                    Professional Information
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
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
                      label="Consultation Fee"
                      value={formatCurrency(selectedDoctor.consultationFee)}
                    />
                    <DetailItem
                      icon={CalendarDays}
                      label="Application Date"
                      value={formatDate(selectedDoctor.createdAt)}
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
                </div>

                <div>
                  <h3 className="mb-2 text-sm font-semibold text-slate-900">
                    Professional Bio
                  </h3>
                  <p className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
                    {selectedDoctor.bio || "No biography provided."}
                  </p>
                </div>

                {selectedDoctor.status === "pending" && (
                  <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDoctor(null);
                        setConfirmation({
                          doctor: selectedDoctor,
                          action: "reject",
                        });
                      }}
                      className="rounded-lg border border-rose-200 px-4 py-2.5 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
                    >
                      Reject Application
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDoctor(null);
                        setConfirmation({
                          doctor: selectedDoctor,
                          action: "approve",
                        });
                      }}
                      className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-dark"
                    >
                      Approve Doctor
                    </button>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Approval / Rejection Confirmation */}
      {confirmation && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div
              className={`mb-4 flex size-12 items-center justify-center rounded-xl ${
                confirmation.action === "approve"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {confirmation.action === "approve" ? (
                <Check className="size-6" />
              ) : (
                <X className="size-6" />
              )}
            </div>

            <h2 className="text-lg font-semibold text-slate-900">
              {confirmation.action === "approve"
                ? "Approve doctor application?"
                : "Reject doctor application?"}
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Are you sure you want to{" "}
              {confirmation.action === "approve" ? "approve" : "reject"} the
              application of{" "}
              <span className="font-semibold text-slate-800">
                {confirmation.doctor.user?.name || "this doctor"}
              </span>
              ?
            </p>

            {actionError && (
              <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                {actionError}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => {
                  setConfirmation(null);
                  setActionError("");
                }}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isUpdating}
                onClick={handleVerification}
                className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 ${
                  confirmation.action === "approve"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                {isUpdating && (
                  <LoaderCircle className="size-4 animate-spin" />
                )}
                {isUpdating
                  ? "Processing..."
                  : confirmation.action === "approve"
                    ? "Confirm Approval"
                    : "Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}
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
    <div className="flex gap-3 rounded-xl border border-slate-100 p-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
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
