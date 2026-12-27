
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
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

const roleConfig: Record<UserRole, { label: string; className: string }> = {
  Admin: {
    label: "Admin",
    className: "border-violet-200 bg-violet-50 text-violet-700",
  },
  Operator: {
    label: "Operator",
    className: "border-sky-200 bg-sky-50 text-sky-700",
  },
  User: {
    label: "Patient",
    className: "border-slate-200 bg-slate-100 text-slate-600",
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
      color: "bg-slate-100 text-slate-700",
    },
    {
      label: "Patients",
      value: summary.patients,
      icon: UserRound,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Operators",
      value: summary.operators,
      icon: BadgeCheck,
      color: "bg-teal-50 text-teal-700",
    },
    {
      label: "Suspended",
      value: summary.suspended,
      icon: ShieldX,
      color: "bg-rose-50 text-rose-700",
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-4 pb-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-teal-700">
              <Users className="size-3.5" />
              Platform administration
            </div>

            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Manage Users
            </h1>

            <p className="mt-1 text-xs text-slate-500">
              Manage members, roles and account access.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={refreshUsers}
            disabled={loading}
            className="h-9 gap-2 border-slate-200"
          >
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {statCards.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
            >
              <Card className="border-slate-200 shadow-none">
                <CardContent className="flex items-center justify-between p-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {item.label}
                    </p>
                    <p className="mt-1 text-xl font-bold text-slate-900">
                      {loading ? <Skeleton className="h-6 w-10" /> : item.value}
                    </p>
                  </div>

                  <div className={`flex size-9 items-center justify-center rounded-lg ${item.color}`}>
                    <item.icon className="size-4" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* User Directory */}
        <Card className="border-slate-200 shadow-none">
          <CardHeader className="space-y-3 p-4 pb-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-sm font-semibold text-slate-900">
                  User directory
                </CardTitle>
                <p className="mt-1 text-xs text-slate-500">
                  Search and manage registered members.
                </p>
              </div>

              <Badge variant="secondary" className="shrink-0 text-[10px]">
                {loading ? "Loading..." : `${users.length} users`}
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_155px_155px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search name or email..."
                  className="h-9 pl-9 text-xs"
                />
              </div>

              <Select
                value={role || "all"}
                onValueChange={(value) => setRole(value === "all" ? "" : value)}
              >
                <SelectTrigger className="h-9 text-xs">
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
                <SelectTrigger className="h-9 text-xs">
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
                  <Badge variant="secondary" className="gap-1 text-[10px]">
                    Search: {query}
                    <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                      <X className="size-3" />
                    </button>
                  </Badge>
                )}

                {role && (
                  <Badge variant="secondary" className="gap-1 text-[10px]">
                    {role}
                    <button type="button" onClick={() => setRole("")} aria-label="Clear role">
                      <X className="size-3" />
                    </button>
                  </Badge>
                )}

                {status && (
                  <Badge variant="secondary" className="gap-1 text-[10px]">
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
                  className="text-[11px] font-semibold text-teal-700"
                >
                  Clear all
                </button>
              </div>
            )}
          </CardHeader>

          <CardContent className="p-0">
            {error && (
              <div className="m-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3">
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-600" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-rose-800">
                    Unable to load users
                  </p>
                  <p className="mt-1 text-xs text-rose-700">{error}</p>
                </div>
                <Button variant="outline" size="sm" onClick={refreshUsers} className="h-7 text-xs">
                  Retry
                </Button>
              </div>
            )}

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="border-y border-slate-100 bg-slate-50">
                  <tr className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Joined</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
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
                        <Users className="mx-auto size-7 text-slate-300" />
                        <p className="mt-2 text-xs font-semibold text-slate-700">
                          No users found
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Try another search or filter.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr key={user.id} className="transition-colors hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <UserIdentity user={user} />
                        </td>
                        <td className="px-4 py-3">
                          <RoleBadge role={user.role} />
                        </td>
                        <td className="px-4 py-3">
                          <AccountBadge status={user.status} />
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openDetails(user)}
                            className="h-7 gap-1.5 px-2 text-xs"
                          >
                            <Eye className="size-3" />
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
            <div className="space-y-2 p-3 md:hidden">
              {loading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <Card key={index} className="border-slate-100 shadow-none">
                    <CardContent className="space-y-2 p-3">
                      <Skeleton className="h-9 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                    </CardContent>
                  </Card>
                ))
              ) : !error && users.length === 0 ? (
                <div className="py-8 text-center">
                  <Users className="mx-auto size-7 text-slate-300" />
                  <p className="mt-2 text-xs font-semibold text-slate-700">No users found</p>
                  <p className="mt-1 text-[11px] text-slate-400">Try changing your filters.</p>
                </div>
              ) : (
                users.map((user) => (
                  <div key={user.id} className="rounded-lg border border-slate-200 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <UserIdentity user={user} />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDetails(user)}
                        aria-label={`View ${user.name}`}
                        className="size-8 shrink-0"
                      >
                        <Eye className="size-4" />
                      </Button>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <RoleBadge role={user.role} />
                      <AccountBadge status={user.status} />
                    </div>

                    <p className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-400">
                      <CalendarDays className="size-3" />
                      Joined {formatDate(user.createdAt)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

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
          <DialogContent className="max-h-[88vh] overflow-y-auto p-0 sm:max-w-lg">
            {selectedUser && (
              <>
                <div className="border-b border-slate-100 bg-slate-50 p-4">
                  <DialogHeader>
                    <DialogTitle className="text-base font-bold">
                      User details
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                      Review account information and permissions.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="mt-4 flex items-center gap-3">
                    <Avatar className="size-12 border border-white">
                      <AvatarImage
                        src={selectedUser.image || undefined}
                        alt={selectedUser.name}
                      />
                      <AvatarFallback className="bg-teal-100 text-sm font-bold text-teal-800">
                        {getInitials(selectedUser.name)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-slate-900">
                        {selectedUser.name}
                      </h3>
                      <p className="mt-0.5 break-all text-xs text-slate-500">
                        {selectedUser.email}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <RoleBadge role={selectedUser.role} />
                        <AccountBadge status={selectedUser.status} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 p-4">
                  <div>
                    <h4 className="mb-2 text-xs font-semibold text-slate-900">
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
                    <div className="rounded-lg border border-sky-100 bg-sky-50 p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-sky-700">
                        Doctor application
                      </p>
                      <p className="mt-1 text-xs font-semibold capitalize text-sky-900">
                        {selectedUser.doctorStatus}
                      </p>
                    </div>
                  )}

                  <div className="border-t border-slate-100 pt-3">
                    <h4 className="mb-3 text-xs font-semibold text-slate-900">
                      Account management
                    </h4>

                    {selectedUser.role === "Admin" ? (
                      <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                        Admin accounts are protected from suspension. Role changes are restricted by backend safeguards.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        <div>
                          <label className="mb-1.5 block text-[11px] font-medium text-slate-500">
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
                            <SelectTrigger className="h-9 text-xs">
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
                          <label className="mb-1.5 block text-[11px] font-medium text-slate-500">
                            Account access
                          </label>

                          <Button
                            variant="outline"
                            disabled={isUpdating}
                            onClick={() =>
                              openConfirmation({
                                type: "account",
                                user: selectedUser,
                                value: selectedUser.status === "active" ? "suspended" : "active",
                              })
                            }
                            className={`h-9 w-full justify-start gap-2 text-xs ${
                              selectedUser.status === "active"
                                ? "border-rose-200 text-rose-700 hover:bg-rose-50"
                                : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                            }`}
                          >
                            {selectedUser.status === "active" ? (
                              <>
                                <ShieldX className="size-3.5" />
                                Suspend account
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="size-3.5" />
                                Reactivate account
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>

                  {actionError && (
                    <p className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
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
              <p className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {actionError}
              </p>
            )}

            <AlertDialogFooter>
              <AlertDialogCancel disabled={isUpdating}>
                Cancel
              </AlertDialogCancel>

              <AlertDialogAction
                disabled={isUpdating}
                onClick={(event) => {
                  event.preventDefault();
                  void handleAction();
                }}
                className="bg-teal-700 text-white hover:bg-teal-800"
              >
                {isUpdating ? (
                  <>
                    <LoaderCircle className="mr-2 size-4 animate-spin" />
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
    <div className="flex min-w-0 items-center gap-2.5">
      <Avatar className="size-9 shrink-0">
        <AvatarImage src={user.image || undefined} alt={user.name} />
        <AvatarFallback className="bg-teal-50 text-[10px] font-semibold text-teal-800">
          {getInitials(user.name)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0">
        <p className="truncate text-xs font-semibold text-slate-800">
          {user.name}
        </p>
        <p className="mt-0.5 max-w-52 truncate text-[10px] text-slate-400">
          {user.email}
        </p>
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: UserRole }) {
  const config = roleConfig[role];

  return (
    <Badge variant="outline" className={`px-2 py-0.5 text-[10px] ${config.className}`}>
      {config.label}
    </Badge>
  );
}

function AccountBadge({ status }: { status: AccountStatus }) {
  return status === "active" ? (
    <Badge
      variant="outline"
      className="gap-1 px-2 py-0.5 text-[10px] border-emerald-200 bg-emerald-50 text-emerald-700"
    >
      <CheckCircle2 className="size-3" />
      Active
    </Badge>
  ) : (
    <Badge
      variant="outline"
      className="gap-1 px-2 py-0.5 text-[10px] border-rose-200 bg-rose-50 text-rose-700"
    >
      <X className="size-3" />
      Suspended
    </Badge>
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
    <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-100 bg-slate-50/70 p-2.5">
      <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-white text-slate-500">
        <Icon className="size-3.5" />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] text-slate-400">{label}</p>
        <p className="mt-0.5 break-all text-[11px] font-semibold text-slate-700">
          {value}
        </p>
      </div>
    </div>
  );
}
