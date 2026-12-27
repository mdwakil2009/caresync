
import type { Metadata } from "next";
import DoctorVerificationContent from "./doctor-verification-content";

;

export const metadata: Metadata = {
  title: "Doctor Verification",
  description: "Review doctor verification requests.",
};

export default function AdminDoctorVerificationPage() {
  return <DoctorVerificationContent />;
}
