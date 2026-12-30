import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "cn";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-xl border border-line bg-white px-3.5 py-2 text-base text-ink shadow-[0_1px_2px_rgba(22,48,63,0.03)] transition-all outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-semibold file:text-ink placeholder:text-ink-muted/70 hover:border-brand/40 focus-visible:border-brand focus-visible:ring-[3px] focus-visible:ring-brand/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-line disabled:bg-surface disabled:text-ink-muted disabled:opacity-100 md:text-sm aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:border-input dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  );
}

export { Input };
