import type { ReactNode } from "react";

import Navbar from "@/components/Shared/Navbar";
import SiteFooter from "@/components/Shared/SiteFooter";

/** Shared layout for every public website page. */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
    </>
  );
}
