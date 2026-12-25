"use client";

import Link from "next/link";

import { getDashboardConfig } from "@/config/dashboard";
import type { DashboardRole } from "@/types/dashboard/shared.types";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

/**
 * Header breadcrumb: `Dashboard → <Role>`. The current page title is
 * rendered underneath it by the header itself.
 */
export default function DashboardBreadcrumb({ role }: { role: DashboardRole }) {
  const config = getDashboardConfig(role);

  return (
    <Breadcrumb>
      <BreadcrumbList className="gap-1 text-[11px] font-medium">
        <BreadcrumbItem>
          <BreadcrumbLink
            render={<Link href="/dashboard" />}
            className="text-slate-400 transition-colors hover:text-brand-dark"
          >
            Dashboard
          </BreadcrumbLink>
        </BreadcrumbItem>

        <BreadcrumbSeparator className="text-slate-300" />

        <BreadcrumbItem>
          <BreadcrumbPage className="text-brand">{config.label}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
