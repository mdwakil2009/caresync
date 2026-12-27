
"use client";

import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Receipt,
  TrendingUp,
  Users,
} from "lucide-react";

import { getAdminAnalytics } from "@/lib/actions/dashboard/admin.action";
import type { AdminDashboardState } from "@/types/dashboard/admin.types";

const initialState: AdminDashboardState = {
  stats: [
    {
      title: "Registered Users",
      value: "—",
      description: "Loading registered users...",
      icon: Users,
      tone: "brand",
    },
    {
      title: "Pending Verifications",
      value: "—",
      description: "Loading verification requests...",
      icon: BadgeCheck,
      tone: "amber",
    },
    {
      title: "Platform Appointments",
      value: "—",
      description: "Loading appointments...",
      icon: TrendingUp,
      tone: "blue",
    },
    {
      title: "Revenue",
      value: "—",
      description: "Loading revenue...",
      icon: Receipt,
      tone: "violet",
    },
  ],
  pendingVerifications: [],
  recentAppointments: [],
  recentActivity: [],
  isLoading: true,
};

export function useAdminDashboard(): AdminDashboardState {
  const [dashboard, setDashboard] =
    useState<AdminDashboardState>(initialState);

  useEffect(() => {
    let isMounted = true;

    const loadDashboard = async () => {
      try {
        const data = await getAdminAnalytics();

        if (!isMounted) return;

        setDashboard({
          stats: [
            {
              title: "Registered Users",
              value: String(data.totalUsers),
              description: "Total registered platform accounts.",
              icon: Users,
              tone: "brand",
            },
            {
              title: "Pending Verifications",
              value: String(data.pendingVerifications),
              description: "Doctor applications awaiting review.",
              icon: BadgeCheck,
              tone: "amber",
            },
            {
              title: "Platform Appointments",
              value: String(data.activeAppointments),
              description: "Currently confirmed appointments.",
              icon: TrendingUp,
              tone: "blue",
            },
            {
              title: "Revenue",
              value: `৳${data.totalRevenue.toLocaleString("en-BD")}`,
              description: "Total successfully paid revenue.",
              icon: Receipt,
              tone: "violet",
            },
          ],
          pendingVerifications: [],
          recentAppointments: [],
          recentActivity: [],
          isLoading: false,
        });
      } catch (error) {
        console.error("Admin dashboard loading failed:", error);

        if (!isMounted) return;

        setDashboard({
          ...initialState,
          isLoading: false,
        });
      }
    };

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  return dashboard;
}
