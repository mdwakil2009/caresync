import type { ReactNode } from "react";

import SiteFooter from "@/components/Shared/SiteFooter";

/** Auth pages keep their own full-screen design with the shared footer. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <SiteFooter />
    </>
  );
}
