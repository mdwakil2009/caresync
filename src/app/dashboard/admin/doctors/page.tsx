
import type { Metadata } from "next";
import DoctorsContent from "./doctors-content";



export const metadata: Metadata = {
  title: "Manage Doctors",
  description: "Manage doctor profiles and account status on CareSync.",
};

export default function AdminDoctorsPage() {
  return <DoctorsContent />;
}
