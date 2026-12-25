
"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";

const BASE_URL =process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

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
// Get Own Doctor Slots
export async function getOwnDoctorSlots() {
  try {
    const tokenData = await auth.api.getToken({
      headers: await headers(),
    });

    const response = await fetch(`${BASE_URL}/api/slots`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${tokenData.token}`,
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to fetch slots");
    }

    return {
      success: true,
      slots: data.slots || [],
      count: data.count || 0,
    };
  } catch (error) {
    console.error("Get Own Doctor Slots Error:", error);

    return {
      success: false,
      slots: [],
      count: 0,
      message: "Failed to fetch slots.",
    };
  }
}
// Create Doctor Slot
export async function createDoctorSlot(input: {
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: "online" | "in-person";
}) {
  try {
    const tokenData = await auth.api.getToken({
      headers: await headers(),
    });

    if (!tokenData?.token) {
      throw new Error("Authentication token not found. Please login again.");
    }

    const response = await fetch(`${BASE_URL}/api/slots`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenData.token}`,
      },
      body: JSON.stringify(input),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to create slot.");
    }

    return {
      success: true,
      message: data.message || "Slot created successfully.",
      slot: data.slot,
    };
  } catch (error) {
    console.error("Create Doctor Slot Error:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to create slot.",
    };
  }
}

 
// Update Doctor Slot
export async function updateDoctorSlot(
  slotId: string,
  input: {
    date: string;
    startTime: string;
    endTime: string;
    fee: number;
    mode: "online" | "in-person";
  },
) {
  try {
    const tokenData = await auth.api.getToken({
      headers: await headers(),
    });

    if (!tokenData?.token) {
      throw new Error("Authentication token not found. Please login again.");
    }

    const response = await fetch(`${BASE_URL}/api/slots/${slotId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenData.token}`,
      },
      body: JSON.stringify(input),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to update slot.");
    }

    return {
      success: true,
      message: data.message || "Slot updated successfully.",
    };
  } catch (error) {
    console.error("Update Doctor Slot Error:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update slot.",
    };
  }
}

// Delete Doctor Slot
export async function deleteDoctorSlot(slotId: string) {
  try {
    const tokenData = await auth.api.getToken({
      headers: await headers(),
    });

    if (!tokenData?.token) {
      throw new Error("Authentication token not found. Please login again.");
    }

    const response = await fetch(`${BASE_URL}/api/slots/${slotId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${tokenData.token}`,
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to delete slot.");
    }

    return {
      success: true,
      message: data.message || "Slot deleted successfully.",
    };
  } catch (error) {
    console.error("Delete Doctor Slot Error:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to delete slot.",
    };
  }
}
