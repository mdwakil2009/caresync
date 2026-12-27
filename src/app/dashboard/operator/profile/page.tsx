
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { UserRound } from "lucide-react";

import DoctorProfileForm from "@/components/dashboard/operator/DoctorProfileForm";
import { getMyDoctorProfile } from "@/lib/actions/dashboard/profile.action";

export const metadata: Metadata = {
  title: "My Profile | CareSync",
  description: "Manage your doctor profile and professional information.",
};



export default async function OperatorProfilePage() {
  const result = await getMyDoctorProfile();

  if (!result.success || !result.doctor) {
    if (
      result.message?.toLowerCase().includes("sign in") ||
      result.message?.toLowerCase().includes("authentication")
    ) {
      redirect("/login");
    }

    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-[#F0F8F5] text-[#0D6046]">
          <UserRound className="size-7" />
        </div>

        <h2 className="text-lg font-bold text-[#193F5B]">
          Unable to Load Profile
        </h2>

        <p className="mt-2 max-w-md text-sm text-slate-500">
          {result.message || "We could not load your doctor profile. Please try again."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#378A88]">
          Account Settings
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#193F5B] sm:text-3xl">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your personal details and professional information.
        </p>
      </div>

      <DoctorProfileForm doctor={result.doctor} />
    </div>
  );
}
