
import type { Metadata } from "next";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import PatientProfileForm from "@/components/dashboard/patient/PatientProfileForm";
import DashboardPageHeader from "@/components/dashboard/shared/DashboardPageHeader";

export const instant = false;

export const metadata: Metadata = {
  title: "My Profile",
  description: "Manage your CareSync patient account.",
};

export default async function PatientProfilePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return null;
  }

  const user = session.user;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <DashboardPageHeader
        title="My Profile"
        description="Manage your personal information and keep your CareSync account up to date."
      />

      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-7 lg:p-8">
        <PatientProfileForm
          user={{
            name: user.name || "",
            email: user.email || "",
            phone: user.phone || "",
            bio: user.bio || "",
            image: user.image || "",
          }}
        />
      </div>
    </div>
  );
}
