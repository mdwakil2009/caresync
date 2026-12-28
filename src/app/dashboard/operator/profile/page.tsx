
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { UserRound } from "lucide-react";

import DashboardPageHeader from "@/components/dashboard/shared/DashboardPageHeader";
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
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-[#e2ecec] bg-white px-4 text-center shadow-[0_1px_2px_rgba(22,48,63,0.04),0_14px_32px_-24px_rgba(25,63,91,0.35)]">
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-[#eaf3f3] text-[#2c706e] ring-1 ring-[#2c706e]/10 ring-inset">
          <UserRound className="size-7" />
        </div>

        <h2 className="text-lg font-bold tracking-tight text-[#16303f]">
          Unable to Load Profile
        </h2>

        <p className="mt-2 max-w-md text-[13px] leading-relaxed text-[#5c7482]">
          {result.message || "We could not load your doctor profile. Please try again."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-6">
      <DashboardPageHeader
        eyebrow="Account Settings"
        title="My Profile"
        description="Manage your personal details and professional information."
      />

      <DoctorProfileForm doctor={result.doctor} />
    </div>
  );
}
