"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { notify } from "@/lib/toast";
import { signOut } from "@/lib/auth-client";

/** Central logout flow for the dashboard (button, dropdown, sheet). */
export function useLogout() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);

      const { error } = await signOut();

      if (error) {
        throw new Error(error.message || "Logout failed.");
      }

      notify.success("Logged out successfully.");
      router.replace("/login");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Logout failed. Please try again.";

      notify.error(message);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return { logout, isLoggingOut };
}
