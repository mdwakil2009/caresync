import type { Metadata } from "next";
import Link from "next/link";
import { Heart, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DashboardPlaceholderPage } from "@/components/dashboard/shared/DashboardPlaceholder";

export const metadata: Metadata = {
  title: "Saved Specialists",
  description: "Doctors you have saved on CareSync.",
};

export default function SavedSpecialistsPage() {
  return (
    <DashboardPlaceholderPage
      title="Saved Specialists"
      description="Doctors you bookmark for quick access later."
      icon={Heart}
      emptyTitle="No saved specialists"
      emptyDescription="Save a doctor from their profile and they will appear here for easy re-booking."
      actions={
        <Button variant="outline" render={<Link href="/doctors" />}>
          <Search className="size-4" />
          Browse doctors
        </Button>
      }
    />
  );
}
