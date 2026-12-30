
"use server";

import { unstable_rethrow } from "next/navigation";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export type DoctorFilters = {
  search?: string;
  specialization?: string;
  minFee?: number;
  maxFee?: number;
  location?: string;
  sortBy?: string;
  sortOrder?: string;
  page?: number;
  limit?: number;
};

// Get All Approved Doctors
export async function getDoctors(filters: DoctorFilters = {}) {
  try {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.set(key, String(value));
      }
    });

    const response = await fetch(
      `${BASE_URL}/api/doctors?${params.toString()}`,
      {
        method: "GET",
        cache: "no-store",
      },
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to fetch doctors");
    }

    return {
      success: true,
      doctors: data.doctors || [],
      count: data.count || 0,
      totalPages: data.totalPages || 0,
      currentPage: data.currentPage || 1,
      limit: data.limit || 9,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Get Doctors Error:", error);

    return {
      success: false,
      doctors: [],
      count: 0,
      totalPages: 0,
      currentPage: 1,
      limit: 9,
      message: "Failed to fetch doctors.",
    };
  }
}
