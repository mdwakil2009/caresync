import * as React from "react";
import { cn } from "cn";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-xl border border-[#d5e3e3] bg-white px-3.5 py-3 text-base text-[#16303f] shadow-[0_1px_2px_rgba(22,48,63,0.03)] transition-all outline-none placeholder:text-[#8ea4ae] hover:border-[#b9d4d3] focus-visible:border-[#378a88] focus-visible:ring-[3px] focus-visible:ring-[#378a88]/20 disabled:cursor-not-allowed disabled:bg-[#f4f8f8] disabled:opacity-100 md:text-sm aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:border-input dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
