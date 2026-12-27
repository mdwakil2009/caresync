
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Stethoscope,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  createDepartmentForAdmin,
  deleteDepartmentForAdmin,
  getAllDepartmentsForAdmin,
  updateDepartmentForAdmin,
  updateDepartmentStatusForAdmin,
} from "@/lib/actions/dashboard/admin.action";

import type { AdminDepartment } from "@/types/dashboard/admin.types";
import type { DashboardColumn } from "@/components/dashboard/shared/DashboardDataTable";

import DashboardDataTable from "@/components/dashboard/shared/DashboardDataTable";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

type DepartmentForm = {
  name: string;
  description: string;
};

const initialForm: DepartmentForm = {
  name: "",
  description: "",
};

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState<AdminDepartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] =
    useState<AdminDepartment | null>(null);

  const [form, setForm] = useState<DepartmentForm>(initialForm);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] =
    useState<AdminDepartment | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDepartments = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const result = await getAllDepartmentsForAdmin();

      setDepartments(result);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load departments.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchDepartments();
  }, [fetchDepartments]);

  const filteredDepartments = useMemo(() => {
    return departments.filter((department) => {
      const matchesSearch =
        department.name.toLowerCase().includes(search.toLowerCase()) ||
        department.description
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && department.isActive) ||
        (statusFilter === "inactive" && !department.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [departments, search, statusFilter]);

  const activeCount = departments.filter(
    (department) => department.isActive,
  ).length;

  const inactiveCount = departments.length - activeCount;

  const specialistCount = departments.reduce(
    (total, department) => total + department.specialists,
    0,
  );

  const openCreateDialog = () => {
    setEditingDepartment(null);
    setForm(initialForm);
    setDialogOpen(true);
  };

  const openEditDialog = (department: AdminDepartment) => {
    setEditingDepartment(department);

    setForm({
      name: department.name,
      description: department.description,
    });

    setDialogOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = form.name.trim();
    const description = form.description.trim();

    if (!name) {
      toast.error("Department name is required.");
      return;
    }

    try {
      setSaving(true);

      if (editingDepartment) {
        await updateDepartmentForAdmin(editingDepartment._id, {
          name,
          description,
        });

        toast.success("Department updated successfully.");
      } else {
        await createDepartmentForAdmin({
          name,
          description,
        });

        toast.success("Department created successfully.");
      }

      setDialogOpen(false);
      setForm(initialForm);
      setEditingDepartment(null);

      await fetchDepartments(true);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusToggle = async (department: AdminDepartment) => {
    try {
      setUpdatingId(department._id);

      await updateDepartmentStatusForAdmin(
        department._id,
        !department.isActive,
      );

      toast.success(
        `Department ${department.isActive ? "deactivated" : "activated"} successfully.`,
      );

      await fetchDepartments(true);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update department status.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const openDeleteDialog = (department: AdminDepartment) => {
    setSelectedDepartment(department);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedDepartment) return;

    try {
      setDeleting(true);

      await deleteDepartmentForAdmin(selectedDepartment._id);

      toast.success("Department deleted successfully.");

      setDeleteDialogOpen(false);
      setSelectedDepartment(null);

      await fetchDepartments(true);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete department.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const columns: DashboardColumn<AdminDepartment>[] = [
    {
      key: "name",
      header: "Department",
      className: "min-w-48",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF5F3] text-[#378A88]">
            <Building2 className="size-5" />
          </div>

          <div className="min-w-0">
            <p className="font-semibold text-[#193F5B]">
              {row.name}
            </p>
            <p className="mt-0.5 max-w-64 truncate text-xs text-slate-500">
              {row.description || "No description provided"}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "specialists",
      header: "Specialists",
      className: "w-32",
      cell: (row) => (
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Users className="size-4 text-[#378A88]" />
          {row.specialists}
        </div>
      ),
    },
    {
      key: "isActive",
      header: "Status",
      className: "w-32",
      cell: (row) => (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
            row.isActive
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-500"
          }`}
        >
          <span
            className={`size-1.5 rounded-full ${
              row.isActive ? "bg-emerald-500" : "bg-slate-400"
            }`}
          />
          {row.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "w-44",
      cell: (row) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-slate-500 hover:bg-[#EAF5F3] hover:text-[#378A88]"
            onClick={() => openEditDialog(row)}
            title="Edit department"
          >
            <Pencil className="size-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-slate-500 hover:bg-amber-50 hover:text-amber-600"
            onClick={() => void handleStatusToggle(row)}
            disabled={updatingId === row._id}
            title={row.isActive ? "Deactivate" : "Activate"}
          >
            {updatingId === row._id ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-slate-500 hover:bg-red-50 hover:text-red-600"
            onClick={() => openDeleteDialog(row)}
            title="Delete department"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <Building2 className="size-4" />
            Admin Dashboard
            <span>/</span>
            <span className="font-medium text-[#193F5B]">
              Departments
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#193F5B]">
            Departments
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage clinical departments and their specialist availability.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => void fetchDepartments(true)}
            disabled={refreshing || loading}
            className="border-slate-200"
          >
            <RefreshCw
              className={`mr-2 size-4 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>

          <Button
            onClick={openCreateDialog}
            className="bg-[#193F5B] text-white hover:bg-[#102A43]"
          >
            <Plus className="mr-2 size-4" />
            Add Department
          </Button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total Departments
            </p>
            <div className="rounded-lg bg-blue-50 p-2 text-[#193F5B]">
              <Building2 className="size-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#193F5B]">
            {loading ? "—" : departments.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Registered clinical departments
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Active Departments
            </p>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
              <CheckCircle2 className="size-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-emerald-600">
            {loading ? "—" : activeCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Currently available
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Inactive Departments
            </p>
            <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
              <CircleAlert className="size-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-amber-600">
            {loading ? "—" : inactiveCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Currently unavailable
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total Specialists
            </p>
            <div className="rounded-lg bg-[#EAF5F3] p-2 text-[#378A88]">
              <Stethoscope className="size-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#378A88]">
            {loading ? "—" : specialistCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Based on department records
          </p>
        </div>
      </div>

      {/* Department Directory */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-[#193F5B]">
              Department Directory
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Manage your platform&apos;s clinical categories.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search departments..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full pl-9 sm:w-60"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-10 rounded-md border border-input bg-white px-3 text-sm text-slate-600 outline-none focus:ring-2 focus:ring-[#378A88]"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <LoaderCircle className="size-8 animate-spin text-[#378A88]" />
            <p className="text-sm text-slate-500">
              Loading departments...
            </p>
          </div>
        ) : (
          <div className="p-4">
            <DashboardDataTable
              columns={columns}
              rows={filteredDepartments}
              getRowKey={(row) => row._id}
              emptyMessage={
                search || statusFilter !== "all"
                  ? "No departments match your search."
                  : "No departments found. Create your first department."
              }
            />

            <div className="mt-4 flex flex-col justify-between gap-2 text-xs text-slate-500 sm:flex-row sm:items-center">
              <p>
                Showing {filteredDepartments.length} of {departments.length}{" "}
                departments
              </p>
              <p>Data synced with CareSync database</p>
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!saving) {
            setDialogOpen(open);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[#193F5B]">
              {editingDepartment ? "Edit Department" : "Add Department"}
            </DialogTitle>
            <DialogDescription>
              {editingDepartment
                ? "Update the clinical department information."
                : "Create a new clinical department for CareSync."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="department-name"
                className="text-sm font-medium text-slate-700"
              >
                Department Name
              </label>

              <Input
                id="department-name"
                placeholder="e.g. Cardiology"
                value={form.name}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    name: event.target.value,
                  }))
                }
                maxLength={80}
                required
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="department-description"
                className="text-sm font-medium text-slate-700"
              >
                Description
              </label>

              <textarea
                id="department-description"
                placeholder="Write a short department description..."
                value={form.description}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    description: event.target.value,
                  }))
                }
                maxLength={500}
                rows={4}
                disabled={saving}
                className="flex w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-[#378A88] disabled:cursor-not-allowed disabled:opacity-50"
              />

              <p className="text-right text-xs text-slate-400">
                {form.description.length}/500
              </p>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={saving}
                className="bg-[#193F5B] text-white hover:bg-[#102A43]"
              >
                {saving && (
                  <LoaderCircle className="mr-2 size-4 animate-spin" />
                )}
                {editingDepartment ? "Save Changes" : "Create Department"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (!deleting) {
            setDeleteDialogOpen(open);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#193F5B]">
              Delete Department?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-700">
                {selectedDepartment?.name}
              </span>
              ? This action cannot be undone. Departments assigned to doctors
              cannot be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
              disabled={deleting}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deleting && (
                <LoaderCircle className="mr-2 size-4 animate-spin" />
              )}
              Delete Department
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
