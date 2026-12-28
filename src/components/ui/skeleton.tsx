import { cn } from "cn";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "animate-pulse rounded-xl bg-[linear-gradient(110deg,#e6efef_8%,#f4f8f8_18%,#e6efef_33%)] bg-[length:200%_100%] dark:bg-muted",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
