"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  Building2,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  Pencil,
  Plus,
  Power,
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
import DashboardStatusBadge from "@/components/dashboard/shared/DashboardStatusBadge";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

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

  const [loadError, setLoadError] = useState("");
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
      setLoadError("");
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Failed to load departments.",
      );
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
        department.name.toLowerCase().includes(search.trim().toLowerCase()) ||
        (department.description ?? "")
          .toLowerCase()
          .includes(search.trim().toLowerCase());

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
      description: department.description ?? "",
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

  const filters = [
    { value: "all", label: "All", count: departments.length },
    { value: "active", label: "Active", count: activeCount },
    { value: "inactive", label: "Inactive", count: inactiveCount },
  ];

  const heroStats = [
    { label: "Departments", value: departments.length, icon: Building2 },
    { label: "Active", value: activeCount, icon: CheckCircle2 },
    { label: "Inactive", value: inactiveCount, icon: CircleAlert },
    { label: "Specialists", value: specialistCount, icon: Stethoscope },
  ];

  return (
    <MotionConfig reducedMotion="user">
    <div className="space-y-5 pb-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#16303F] via-[#193F5B] to-[#2C706E] p-5 text-white shadow-xl shadow-[#16303F]/15 sm:p-6"
      >
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, 30, 0], y: [0, 18, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -top-20 -right-12 size-60 rounded-full bg-white/10 blur-3xl"
        />

        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.18em] text-[#B9D8D6] uppercase">
              Admin Dashboard
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight">
              Departments
            </h1>
            <p className="mt-1 text-xs text-white/70">
              Manage clinical departments and their specialist availability.
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={() => void fetchDepartments(true)}
              disabled={refreshing || loading}
              className="h-9 gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 text-white hover:bg-white/20"
            >
              <RefreshCw
                className={`size-4 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            <Button
              onClick={openCreateDialog}
              className="h-9 gap-2 rounded-xl bg-white px-3.5 text-[#16303F] hover:bg-[#EAF3F3]"
            >
              <Plus className="size-4" />
              Add Department
            </Button>
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {heroStats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="flex items-center gap-3 rounded-2xl bg-white/10 px-3 py-2.5 ring-1 ring-white/15"
            >
              <Icon className="size-5 text-[#B9D8D6]" aria-hidden="true" />
              <div>
                <p className="text-xl font-bold leading-6 tabular-nums">
                  {loading ? "—" : value}
                </p>
                <p className="text-[11px] text-white/65">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Filter bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E2ECEC] bg-white p-2 shadow-sm md:flex-row md:items-center md:justify-between">
        <div
          role="group"
          aria-label="Filter departments by status"
          className="flex gap-1 rounded-xl bg-[#F1F6F6] p-1"
        >
          {filters.map((filter) => {
            const active = statusFilter === filter.value;

            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => setStatusFilter(filter.value)}
                aria-pressed={active}
                className={`relative flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors md:flex-none ${
                  active ? "text-white" : "text-[#6B838E] hover:text-[#16303F]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="department-filter"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#193F5B] to-[#2C706E] shadow-md"
                  />
                )}
                <span className="relative">{filter.label}</span>
                <span
                  className={`relative rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active ? "bg-white/20" : "bg-white"
                  }`}
                >
                  {filter.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#8AA0AA]"
            aria-hidden="true"
          />
          <Input
            placeholder="Search departments..."
            aria-label="Search departments"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10 rounded-xl px-10"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#8AA0AA] hover:text-[#16303F]"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      {loadError && (
        <div role="alert" className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <CircleAlert className="size-5 shrink-0" />
          {loadError}
        </div>
      )}

      {/* Department cards */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-[#5C7482]">
          <LoaderCircle className="size-6 animate-spin text-[#378A88]" />
          Loading departments...
        </div>
      ) : filteredDepartments.length === 0 ? (
        !loadError && (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-[#D5E3E3] bg-white px-4 text-center">
            <Building2 className="size-10 text-[#B9D8D6]" />
            <p className="mt-3 text-sm font-semibold text-[#16303F]">
              {departments.length
                ? "No departments match your search."
                : "No departments found. Create your first department."}
            </p>
            <Button
              variant="outline"
              onClick={
                departments.length
                  ? () => {
                      setSearch("");
                      setStatusFilter("all");
                    }
                  : openCreateDialog
              }
              className="mt-4"
            >
              {departments.length ? "Clear filters" : "Add Department"}
            </Button>
          </div>
        )
      ) : (
        <motion.ul layout className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredDepartments.map((department) => (
              <motion.li
                layout
                key={department._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                whileHover={{ y: -5 }}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E2ECEC] bg-white p-5 shadow-sm transition-shadow hover:shadow-xl hover:shadow-[#16303F]/10"
              >
                <span
                  className={`absolute inset-x-0 top-0 h-1 ${
                    department.isActive
                      ? "bg-gradient-to-r from-[#193F5B] to-[#378A88]"
                      : "bg-slate-200"
                  }`}
                />
                <Building2
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-5 top-10 size-28 text-[#2C706E]/[0.05] transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110"
                />

                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`flex size-12 items-center justify-center rounded-2xl text-lg font-bold ${
                      department.isActive
                        ? "bg-[#EAF3F3] text-[#2C706E]"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {department.name.charAt(0).toUpperCase()}
                  </span>
                  <DashboardStatusBadge
                    tone={department.isActive ? "success" : "neutral"}
                    dot
                  >
                    {department.isActive ? "Active" : "Inactive"}
                  </DashboardStatusBadge>
                </div>

                <h3 className="relative mt-4 text-base font-semibold text-[#16303F]">
                  {department.name}
                </h3>
                <p className="relative mt-1 line-clamp-2 flex-1 text-xs leading-5 text-[#6B838E]">
                  {department.description || "No description provided"}
                </p>

                <div className="relative mt-4 flex items-center justify-between border-t border-[#EEF4F4] pt-3">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[#16303F]">
                    <Users className="size-4 text-[#378A88]" aria-hidden="true" />
                    {department.specialists}
                    <span className="font-normal text-[#8AA0AA]">
                      specialists
                    </span>
                  </span>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => openEditDialog(department)}
                      aria-label={`Edit ${department.name}`}
                      title="Edit department"
                      className="text-[#5C7482] hover:bg-[#EAF3F3] hover:text-[#2C706E]"
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => void handleStatusToggle(department)}
                      disabled={updatingId === department._id}
                      aria-label={`${department.isActive ? "Deactivate" : "Activate"} ${department.name}`}
                      title={department.isActive ? "Deactivate" : "Activate"}
                      className="text-[#5C7482] hover:bg-amber-50 hover:text-amber-700"
                    >
                      {updatingId === department._id ? (
                        <LoaderCircle className="size-4 animate-spin" />
                      ) : (
                        <Power className="size-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => openDeleteDialog(department)}
                      aria-label={`Delete ${department.name}`}
                      title="Delete department"
                      className="text-[#5C7482] hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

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
            <DialogTitle>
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
                className="text-[13px] font-semibold text-[#193F5B]"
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
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="department-description"
                className="text-[13px] font-semibold text-[#193F5B]"
              >
                Description
              </label>

              <Textarea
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
                className="resize-none"
              />

              <p className="text-right text-xs text-[#8AA0AA] tabular-nums">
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

              <Button type="submit" disabled={saving}>
                {saving && (
                  <LoaderCircle className="size-4 animate-spin" />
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
            <AlertDialogTitle>Delete Department?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#16303F]">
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
              variant="destructive"
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
              disabled={deleting}
            >
              {deleting && (
                <LoaderCircle className="size-4 animate-spin" />
              )}
              Delete Department
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
    </MotionConfig>
  );
}
