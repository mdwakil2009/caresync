import type { Metadata } from "next";

import BrowseDepartments from "@/components/Home/BrowseDepartments";

export const metadata: Metadata = {
  title: "Departments",
  description: "Browse CareSync medical departments and specialists.",
};

export default function DepartmentsPage() {
  return <BrowseDepartments />;
}
