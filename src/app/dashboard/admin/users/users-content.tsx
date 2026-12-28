
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import {
  AlertCircle,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  LoaderCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  ShieldX,
  UserRound,
  Users,
  X,
} from "lucide-react";
import type { ElementType } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  AlertDialogAction,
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
import DashboardStatusBadge, {
  type DashboardStatusTone,
} from "@/components/dashboard/shared/DashboardStatusBadge";

import {
  getManagedUsers,
  updateManagedUserAccountStatus,
  updateManagedUserRole,
  type AdminManagedUser,
} from "@/lib/actions/dashboard/user-management.action";

type UserRole = "User" | "Operator" | "Admin";
type AccountStatus = "active" | "suspended";

type ManagementAction =
  | { type: "role"; user: AdminManagedUser; value: UserRole }
  | { type: "account"; user: AdminManagedUser; value: AccountStatus };

const roleConfig: Record<UserRole, { label: string; tone: DashboardStatusTone }> = {
  Admin: {
    label: "Admin",
    tone: "violet",
  },
  Operator: {
    label: "Operator",
    tone: "info",
  },
  User: {
    label: "Patient",
    tone: "neutral",
  },
};

const formatDate = (date: string | null) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
};

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const getErrorMessage = (error: unknown) =>
  error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";

export default function UsersContent() {
  const [users, setUsers] = useState<AdminManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedUser, setSelectedUser] =
    useState<AdminManagedUser | null>(null);
  const [confirmation, setConfirmation] =
    useState<ManagementAction | null>(null);

  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getManagedUsers({
        search,
        role: role as "" | UserRole,
        status: status as "" | AccountStatus,
      });

      setUsers(result);
    } catch (error) {
      setError(getErrorMessage(error));
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [search, role, status]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers, reloadKey]);

  const refreshUsers = () => setReloadKey((previous) => previous + 1);

  const summary = useMemo(
    () => ({
      total: users.length,
      patients: users.filter((user) => user.role === "User").length,
      operators: users.filter((user) => user.role === "Operator").length,
      suspended: users.filter((user) => user.status === "suspended").length,
    }),
    [users],
  );

  const openDetails = (user: AdminManagedUser) => {
    setSelectedUser(user);
    setActionError("");
  };

  const openConfirmation = (action: ManagementAction) => {
    setActionError("");
    setConfirmation(action);
  };

  const handleAction = async () => {
    if (!confirmation) return;

    try {
      setIsUpdating(true);
      setActionError("");

      if (confirmation.type === "role") {
        await updateManagedUserRole(
          confirmation.user.id,
          confirmation.value,
        );
      } else {
        await updateManagedUserAccountStatus(
          confirmation.user.id,
          confirmation.value,
        );
      }

      setConfirmation(null);
      setSelectedUser(null);
      refreshUsers();
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setIsUpdating(false);
    }
  };

  const statCards = [
    {
      label: "Total users",
      value: summary.total,
      icon: Users,
      color: "bg-[#EAF3F3] text-[#2C706E] ring-[#2C706E]/10",
      bar: "from-[#193F5B] to-[#378A88]",
    },
    {
      label: "Patients",
      value: summary.patients,
      icon: UserRound,
      color: "bg-sky-50 text-sky-700 ring-sky-600/10",
      bar: "from-sky-600 to-sky-400",
    },
    {
      label: "Operators",
      value: summary.operators,
      icon: BadgeCheck,
      color: "bg-violet-50 text-violet-700 ring-violet-600/10",
      bar: "from-violet-600 to-violet-400",
    },
    {
      label: "Suspended",
      value: summary.suspended,
      icon: ShieldX,
      color: "bg-rose-50 text-rose-700 ring-rose-600/10",
      bar: "from-rose-500 to-rose-300",
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-5 pb-6">
        {/* Header */}
        <DashboardPageHeader
          eyebrow="Platform administration"
          title="Manage Users"
          description="Manage members, roles and account access."
          actions={
            <Button
              variant="outline"
              onClick={refreshUsers}
              disabled={loading}
            >
              <RefreshCw
                className={`size-4 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          }
        />

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {statCards.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              className="relative flex items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[#E2ECEC] bg-white p-4 shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)] transition-colors hover:border-[#B9D8D6] sm:p-5"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#5C7482] sm:text-[12.5px]">
                  {item.label}
                </p>
                {loading ? (
                  <Skeleton className="mt-2 h-7 w-12" />
                ) : (
                  <p className="mt-2 text-[1.5rem] leading-none font-bold tracking-tight text-[#16303F] tabular-nums sm:text-[1.75rem]">
                    {item.value}
                  </p>
                )}
              </div>

              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset sm:size-11 sm:rounded-2xl ${item.color}`}
              >
                <item.icon className="size-5" aria-hidden="true" />
              </div>

              <span
                aria-hidden="true"
                className={`absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r opacity-80 ${item.bar}`}
              />
            </motion.div>
          ))}
        </div>

        {/* User Directory */}
        <DashboardSection
          title="User directory"
          description="Search and manage registered members."
          icon={Users}
          iconTone="brand"
          contentClassName="p-0"
          action={
            <Badge variant="secondary" className="shrink-0">
              {loading ? "Loading..." : `${users.length} users`}
            </Badge>
          }
        >
          <div className="space-y-3 border-b border-[#EEF4F4] px-4 py-4 sm:px-5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_155px_155px]">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#8AA0AA]"
                  aria-hidden="true"
                />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search name or email..."
                  className="pl-10"
                />
              </div>

              <Select
                value={role || "all"}
                onValueChange={(value) => setRole(value === "all" ? "" : value)}
              >
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue placeholder="All roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All roles</SelectItem>
                  <SelectItem value="User">Patient</SelectItem>
                  <SelectItem value="Operator">Operator</SelectItem>
                  <SelectItem value="Admin">Admin</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={status || "all"}
                onValueChange={(value) => setStatus(value === "all" ? "" : value)}
              >
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(query || role || status) && (
              <div className="flex flex-wrap items-center gap-2">
                {query && (
                  <Badge variant="secondary" className="gap-1">
                    Search: {query}
                    <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                      <X className="size-3" />
                    </button>
                  </Badge>
                )}

                {role && (
                  <Badge variant="secondary" className="gap-1">
                    {role}
                    <button type="button" onClick={() => setRole("")} aria-label="Clear role">
                      <X className="size-3" />
                    </button>
                  </Badge>
                )}

                {status && (
                  <Badge variant="secondary" className="gap-1">
                    {status}
                    <button type="button" onClick={() => setStatus("")} aria-label="Clear status">
                      <X className="size-3" />
                    </button>
                  </Badge>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setRole("");
                    setStatus("");
                  }}
                  className="text-xs font-semibold text-[#2C706E] transition-colors hover:text-[#193F5B]"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="m-4 flex flex-col gap-3 rounded-2xl border border-red-200/70 bg-red-50 p-4 sm:flex-row sm:items-start">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-red-700">
                  Unable to load users
                </p>
                <p className="mt-1 text-xs text-red-600">{error}</p>
              </div>
              <Button variant="outline" size="sm" onClick={refreshUsers}>
                Retry
              </Button>
            </div>
          )}

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto cs-scroll md:block">
              <table className="w-full min-w-[680px] text-left">
                <thead className="border-y border-[#EAF1F1] bg-[#F6FAFA]">
                  <tr className="text-[11px] font-semibold tracking-[0.07em] whitespace-nowrap text-[#647C87] uppercase">
                    <th className="px-4 py-3.5 pl-5">User</th>
                    <th className="px-4 py-3.5">Role</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Joined</th>
                    <th className="px-4 py-3.5 pr-5 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#EEF4F4]">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <tr key={index}>
                        {Array.from({ length: 5 }).map((__, cell) => (
                          <td key={cell} className="px-4 py-4">
                            <Skeleton className="h-4 w-full max-w-28" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : !error && users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-12 text-center">
                        <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                          <span className="flex size-12 items-center justify-center rounded-2xl bg-[#EAF3F3] text-[#2C706E] ring-1 ring-[#2C706E]/10 ring-inset">
                            <Users className="size-5" aria-hidden="true" />
                          </span>
                          <p className="text-[13px] font-semibold text-[#16303F]">
                            No users found
                          </p>
                          <p className="text-xs leading-relaxed text-[#6B838E]">
                            Try another search or filter.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr key={user.id} className="transition-colors hover:bg-[#F7FBFB]">
                        <td className="px-4 py-3.5 pl-5">
                          <UserIdentity user={user} />
                        </td>
                        <td className="px-4 py-3.5">
                          <RoleBadge role={user.role} />
                        </td>
                        <td className="px-4 py-3.5">
                          <AccountBadge status={user.status} />
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#6B838E] tabular-nums">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-4 py-3.5 pr-5 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openDetails(user)}
                            className="h-8 gap-1.5 px-3 text-xs"
                          >
                            <Eye className="size-3.5" />
                            View
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile List */}
            <div className="space-y-2.5 p-3 md:hidden">
              {loading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="space-y-2 rounded-2xl border border-[#EEF4F4] bg-white p-3.5"
                  >
                    <Skeleton className="h-10 w-full rounded-xl" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                ))
              ) : !error && users.length === 0 ? (
                <DashboardEmptyState
                  icon={Users}
                  title="No users found"
                  description="Try changing your filters."
                  className="py-8"
                />
              ) : (
                users.map((user) => (
                  <div
                    key={user.id}
                    className="rounded-2xl border border-[#E2ECEC] bg-white p-3.5 shadow-[0_1px_2px_rgba(22,48,63,0.03)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <UserIdentity user={user} />
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openDetails(user)}
                        aria-label={`View ${user.name}`}
                        className="shrink-0"
                      >
                        <Eye className="size-4" />
                      </Button>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <RoleBadge role={user.role} />
                      <AccountBadge status={user.status} />
                    </div>

                    <p className="mt-2.5 flex items-center gap-1.5 text-xs text-[#6B838E] tabular-nums">
                      <CalendarDays className="size-3.5" />
                      Joined {formatDate(user.createdAt)}
                    </p>
                  </div>
                ))
              )}
            </div>
        </DashboardSection>

        {/* User Details */}
        <Dialog
          open={!!selectedUser}
          onOpenChange={(open) => {
            if (!open) {
              setSelectedUser(null);
              setActionError("");
            }
          }}
        >
          <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto cs-scroll p-0 sm:max-w-lg">
            {selectedUser && (
              <>
                <div className="border-b border-[#EEF4F4] bg-gradient-to-br from-[#F6FAFA] to-[#EAF3F3] p-5 sm:p-6">
                  <DialogHeader className="pr-10">
                    <DialogTitle className="text-base font-bold">
                      User details
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                      Review account information and permissions.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="mt-4 flex items-center gap-3.5">
                    <Avatar className="size-12 border-2 border-white shadow-sm ring-1 ring-[#2C706E]/10">
                      <AvatarImage
                        src={selectedUser.image || undefined}
                        alt={selectedUser.name}
                      />
                      <AvatarFallback className="bg-gradient-to-br from-[#193F5B] to-[#2C706E] text-sm font-bold text-white">
                        {getInitials(selectedUser.name)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-[#16303F]">
                        {selectedUser.name}
                      </h3>
                      <p className="mt-0.5 break-all text-xs text-[#5C7482]">
                        {selectedUser.email}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <RoleBadge role={selectedUser.role} />
                        <AccountBadge status={selectedUser.status} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 p-5 sm:p-6">
                  <div>
                    <h4 className="mb-2 text-[13px] font-semibold text-[#16303F]">
                      Account information
                    </h4>

                    <div className="grid grid-cols-2 gap-2">
                      <DetailItem
                        icon={UserRound}
                        label="User ID"
                        value={selectedUser.id}
                      />
                      <DetailItem
                        icon={CalendarDays}
                        label="Registered"
                        value={formatDate(selectedUser.createdAt)}
                      />
                      <DetailItem
                        icon={ShieldCheck}
                        label="Role"
                        value={roleConfig[selectedUser.role].label}
                      />
                      <DetailItem
                        icon={Clock3}
                        label="Status"
                        value={selectedUser.status === "active" ? "Active" : "Suspended"}
                      />
                    </div>
                  </div>

                  {selectedUser.doctorStatus && (
                    <div className="rounded-xl border border-sky-200/70 bg-sky-50 p-3">
                      <p className="text-[10px] font-bold tracking-[0.12em] text-sky-700 uppercase">
                        Doctor application
                      </p>
                      <p className="mt-1 text-xs font-semibold text-sky-900 capitalize">
                        {selectedUser.doctorStatus}
                      </p>
                    </div>
                  )}

                  <div className="border-t border-[#EEF4F4] pt-4">
                    <h4 className="mb-3 text-[13px] font-semibold text-[#16303F]">
                      Account management
                    </h4>

                    {selectedUser.role === "Admin" ? (
                      <p className="rounded-xl border border-amber-200/70 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                        Admin accounts are protected from suspension. Role changes are restricted by backend safeguards.
                      </p>
                    ) : (
                      <div className="space-y-3.5">
                        <div>
                          <label className="mb-1.5 block text-[13px] font-semibold text-[#193F5B]">
                            Change role
                          </label>

                          <Select
                            value={selectedUser.role}
                            onValueChange={(value) =>
                              openConfirmation({
                                type: "role",
                                user: selectedUser,
                                value: value as UserRole,
                              })
                            }
                          >
                            <SelectTrigger className="w-full cursor-pointer">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="User">Patient</SelectItem>
                              <SelectItem value="Operator">Operator</SelectItem>
                              <SelectItem value="Admin">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <label className="mb-1.5 block text-[13px] font-semibold text-[#193F5B]">
                            Account access
                          </label>

                          <Button
                            variant={
                              selectedUser.status === "active"
                                ? "destructive"
                                : "default"
                            }
                            disabled={isUpdating}
                            onClick={() =>
                              openConfirmation({
                                type: "account",
                                user: selectedUser,
                                value: selectedUser.status === "active" ? "suspended" : "active",
                              })
                            }
                            className="h-10 w-full justify-start gap-2 text-[13px]"
                          >
                            {selectedUser.status === "active" ? (
                              <>
                                <ShieldX className="size-4" />
                                Suspend account
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="size-4" />
                                Reactivate account
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>

                  {actionError && (
                    <p className="rounded-xl border border-red-200/70 bg-red-50 p-3 text-xs text-red-600">
                      {actionError}
                    </p>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Confirmation */}
        <AlertDialog
          open={!!confirmation}
          onOpenChange={(open) => {
            if (!open && !isUpdating) {
              setConfirmation(null);
              setActionError("");
            }
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="text-base">
                {confirmation?.type === "role"
                  ? "Confirm role change"
                  : confirmation?.value === "suspended"
                    ? "Suspend account?"
                    : "Reactivate account?"}
              </AlertDialogTitle>

              <AlertDialogDescription className="text-sm">
                {confirmation?.type === "role"
                  ? `Change ${confirmation.user.name}'s role to ${
                      confirmation.value === "User" ? "Patient" : confirmation.value
                    }? Their permissions will be updated.`
                  : confirmation?.value === "suspended"
                    ? `Suspend ${confirmation?.user.name}'s account?`
                    : `Reactivate ${confirmation?.user.name}'s account?`}
              </AlertDialogDescription>
            </AlertDialogHeader>

            {actionError && (
              <p className="rounded-xl border border-red-200/70 bg-red-50 p-3 text-xs text-red-600">
                {actionError}
              </p>
            )}

            <AlertDialogFooter>
              <AlertDialogCancel disabled={isUpdating}>
                Cancel
              </AlertDialogCancel>

              <AlertDialogAction
                variant={
                  confirmation?.type === "account" &&
                  confirmation?.value === "suspended"
                    ? "destructive"
                    : "default"
                }
                disabled={isUpdating}
                onClick={(event) => {
                  event.preventDefault();
                  void handleAction();
                }}
                className="min-w-24"
              >
                {isUpdating ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Confirm"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MotionConfig>
  );
}

function UserIdentity({ user }: { user: AdminManagedUser }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar className="size-10 shrink-0 shadow-sm">
        <AvatarImage src={user.image || undefined} alt={user.name} />
        <AvatarFallback className="bg-gradient-to-br from-[#193F5B] to-[#2C706E] text-xs font-semibold text-white">
          {getInitials(user.name)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0">
        <p className="truncate text-[13px] font-semibold text-[#16303F]">
          {user.name}
        </p>
        <p className="mt-0.5 max-w-52 truncate text-xs text-[#6B838E]">
          {user.email}
        </p>
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: UserRole }) {
  const config = roleConfig[role];

  return (
    <DashboardStatusBadge tone={config.tone}>
      {config.label}
    </DashboardStatusBadge>
  );
}

function AccountBadge({ status }: { status: AccountStatus }) {
  return status === "active" ? (
    <DashboardStatusBadge tone="success" icon={CheckCircle2}>
      Active
    </DashboardStatusBadge>
  ) : (
    <DashboardStatusBadge tone="danger" icon={X}>
      Suspended
    </DashboardStatusBadge>
  );
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[#EEF4F4] bg-[#F7FBFB] p-3">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF3F3] text-[#2C706E] ring-1 ring-[#2C706E]/10 ring-inset">
        <Icon className="size-4" />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-medium text-[#6B838E]">{label}</p>
        <p className="mt-0.5 break-all text-xs font-semibold text-[#16303F]">
          {value}
        </p>
      </div>
    </div>
  );
}
