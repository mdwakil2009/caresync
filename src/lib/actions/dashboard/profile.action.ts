
"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export type UpdateProfileInput = {
  name: string;
  phone: string;
  bio: string;
  image: string;
};

export async function updateMyProfile(input: UpdateProfileInput) {
  try {
    const requestHeaders = await headers();

    const session = await auth.api
      .getSession({ headers: requestHeaders })
      .catch(() => null);

    if (!session?.user) {
      return {
        success: false,
        message: "Please sign in to update your profile.",
      };
    }

    const tokenData = await auth.api.getToken({
      headers: requestHeaders,
    });

    if (!tokenData?.token) {
      return {
        success: false,
        message: "Authentication token not found. Please login again.",
      };
    }

    const apiUrl = `${BASE_URL}/api/users/me/profile`;

    console.log("PROFILE API URL:", apiUrl);

    const response = await fetch(apiUrl, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenData.token}`,
      },
      body: JSON.stringify(input),
      cache: "no-store",
    });

    const responseText = await response.text();

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      console.error("Profile API returned non-JSON response:", {
        url: apiUrl,
        status: response.status,
        contentType: response.headers.get("content-type"),
        response: responseText.slice(0, 1000),
      });

      return {
        success: false,
        message: `Profile API error (${response.status}).`,
      };
    }

    if (!response.ok || !data.success) {
      console.error("PROFILE API ERROR DETAILS:", {
        url: apiUrl,
        status: response.status,
        data,
      });

      return {
        success: false,
        message: data.message || "Failed to update profile.",
      };
    }

    return {
      success: true,
      message: data.message || "Profile updated successfully.",
      user: data.user,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Update My Profile Error:", error);

    return {
      success: false,
      message: "Failed to update profile. Please try again.",
    };
  }
}

export async function uploadProfileImage(formData: FormData) {
  try {
    const requestHeaders = await headers();

    const session = await auth.api
      .getSession({ headers: requestHeaders })
      .catch(() => null);

    if (!session?.user) {
      return {
        success: false,
        message: "Please sign in to upload your profile photo.",
      };
    }

    const image = formData.get("image");

    if (!(image instanceof File)) {
      return {
        success: false,
        message: "Please select an image.",
      };
    }

    if (!image.type.startsWith("image/")) {
      return {
        success: false,
        message: "Please select a valid image file.",
      };
    }

    if (image.size > 5 * 1024 * 1024) {
      return {
        success: false,
        message: "Image size must be less than 5MB.",
      };
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!apiKey) {
      return {
        success: false,
        message: "ImgBB API key is missing.",
      };
    }

    const uploadData = new FormData();
    uploadData.append("image", image);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${apiKey}`,
      {
        method: "POST",
        body: uploadData,
      },
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      return {
        success: false,
        message: "Image upload failed. Please try again.",
      };
    }

    return {
      success: true,
      message: "Profile photo uploaded successfully.",
      image: data.data.display_url,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Upload Profile Image Error:", error);

    return {
      success: false,
      message: "Failed to upload image. Please try again.",
    };
  }
}
export type UpdateDoctorProfileInput = {
  degree: string;
  specialization: string;
  bmdcNumber: string;
  experience: number;
  consultationFee: number;
  clinicName: string;
  clinicAddress: string;
  bio: string;
};

export async function updateMyDoctorProfile(
  input: UpdateDoctorProfileInput,
) {
  try {
    const requestHeaders = await headers();

    const session = await auth.api
      .getSession({ headers: requestHeaders })
      .catch(() => null);

    if (!session?.user) {
      return {
        success: false,
        message: "Please sign in to update your doctor profile.",
      };
    }

    const tokenData = await auth.api.getToken({
      headers: requestHeaders,
    });

    if (!tokenData?.token) {
      return {
        success: false,
        message: "Authentication token not found. Please login again.",
      };
    }

    const response = await fetch(`${BASE_URL}/api/doctors/profile`, {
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
      return {
        success: false,
        message: data.message || "Failed to update doctor profile.",
      };
    }

    return {
      success: true,
      message: data.message || "Doctor profile updated successfully.",
      doctor: data.doctor,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Update Doctor Profile Error:", error);

    return {
      success: false,
      message: "Failed to update doctor profile. Please try again.",
    };
  }
}
export async function getMyDoctorProfile() {
  try {
    const requestHeaders = await headers();

    const session = await auth.api
      .getSession({ headers: requestHeaders })
      .catch(() => null);

    if (!session?.user) {
      return {
        success: false,
        message: "Please sign in to view your doctor profile.",
        doctor: null,
      };
    }

    const tokenData = await auth.api.getToken({
      headers: requestHeaders,
    });

    if (!tokenData?.token) {
      return {
        success: false,
        message: "Authentication token not found. Please login again.",
        doctor: null,
      };
    }

    const response = await fetch(`${BASE_URL}/api/doctors/profile`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${tokenData.token}`,
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      return {
        success: false,
        message: data.message || "Failed to fetch doctor profile.",
        doctor: null,
      };
    }

    return {
      success: true,
      doctor: data.doctor,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Get Doctor Profile Error:", error);

    return {
      success: false,
      message: "Failed to fetch doctor profile.",
      doctor: null,
    };
  }
}