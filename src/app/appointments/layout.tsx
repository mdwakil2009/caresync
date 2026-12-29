import type { ReactNode } from "react";

import SiteFooter from "@/components/Shared/SiteFooter";

/** Appointment result pages keep their own shell with the shared footer. */
export default function AppointmentsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      {children}
      <SiteFooter />
    </>
  );
}
