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
 * Header breadcrumb: `Dashboard > <Role>`. The current page title is
 * rendered underneath it by the header itself.
 */
export default function DashboardBreadcrumb({ role }: { role: DashboardRole }) {
  const config = getDashboardConfig(role);

  return (
    <Breadcrumb>
      <BreadcrumbList className="gap-1.5 text-[11px] font-medium">
        <BreadcrumbItem>
          <BreadcrumbLink
            render={<Link href="/dashboard" />}
            className="text-ink-muted transition-colors hover:text-ink"
          >
            Dashboard
          </BreadcrumbLink>
        </BreadcrumbItem>

        <BreadcrumbSeparator className="text-ink-muted/60" />

        <BreadcrumbItem>
          <BreadcrumbPage className="font-semibold text-brand">
            {config.label}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
