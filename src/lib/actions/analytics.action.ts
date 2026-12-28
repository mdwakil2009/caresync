
"use server";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export type PublicAnalytics = {
  verifiedSpecialists: number;
  completedConsultations: number;
  activeAppointments: number;
};

type PublicAnalyticsResponse = {
  success: boolean;
  message: string;
  data: PublicAnalytics;
};

export async function getPublicAnalytics(): Promise<{
  success: boolean;
  data: PublicAnalytics | null;
  message?: string;
}> {
  try {
    const response = await fetch(`${BASE_URL}/api/analytics/public`, {
      method: "GET",
      cache: "no-store",
    });

    const result: PublicAnalyticsResponse = await response.json();

    if (!response.ok || !result.success) {
      return {
        success: false,
        data: null,
        message: result.message || "Failed to load analytics.",
      };
    }

    return {
      success: true,
      data: result.data,
    };
  } catch (error) {
    console.error("Public analytics fetch error:", error);

    return {
      success: false,
      data: null,
      message: "Unable to connect to the server.",
    };
  }
}
