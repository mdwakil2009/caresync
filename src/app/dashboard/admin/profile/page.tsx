
import type { Metadata } from "next";
import AdminProfileContent from "./AdminProfileContent";


export const metadata: Metadata = {
  title: "My Profile",
  description: "Manage your CareSync admin account.",
};

export default function AdminProfilePage() {
  return <AdminProfileContent />;
}
