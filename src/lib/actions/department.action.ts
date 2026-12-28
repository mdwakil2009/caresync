
"use server";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export type Department = {
  _id: string;
  name: string;
  description: string;
  specialists: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

type DepartmentsResponse = {
  success: boolean;
  count: number;
  departments: Department[];
  message?: string;
};

export async function getDepartments(): Promise<{
  success: boolean;
  departments: Department[];
  count: number;
  message?: string;
}> {
  try {
    const response = await fetch(`${BASE_URL}/api/departments`, {
      method: "GET",
      cache: "no-store",
    });

    const data: DepartmentsResponse = await response.json();

    if (!response.ok || !data.success) {
      return {
        success: false,
        departments: [],
        count: 0,
        message: data.message || "Failed to load departments.",
      };
    }

    const activeDepartments = (data.departments || []).filter(
      (department) => department.isActive !== false,
    );

    return {
      success: true,
      departments: activeDepartments,
      count: activeDepartments.length,
    };
  } catch (error) {
    console.error("Get departments error:", error);

    return {
      success: false,
      departments: [],
      count: 0,
      message: "Unable to connect to the server.",
    };
  }
}
