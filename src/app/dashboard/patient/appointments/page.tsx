import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, CalendarDays, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DashboardEmptyState from "@/components/dashboard/shared/DashboardEmptyState";
import DashboardPageHeader from "@/components/dashboard/shared/DashboardPageHeader";

export const metadata: Metadata = {
  title: "My Appointments",
  description: "View and manage your CareSync appointments.",
};

export default function PatientAppointmentsPage() {
  return (
    <div className="space-y-5">
      <DashboardPageHeader
        title="My Appointments"
        description="Every consultation you have booked, past and upcoming."
        actions={
          <Button render={<Link href="/doctors" />}>
            <Search className="size-4" />
            Book appointment
          </Button>
        }
      />

      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="past">Past</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming">
          <DashboardEmptyState
            icon={CalendarClock}
            title="No upcoming appointments"
            description="Booked consultations will appear here with their date, time and doctor. Booking functionality is coming soon."
          />
        </TabsContent>

        <TabsContent value="past">
          <DashboardEmptyState
            icon={CalendarDays}
            title="No past appointments"
            description="Completed and cancelled visits will be listed here once your visit history is recorded."
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
