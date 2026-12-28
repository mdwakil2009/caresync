import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const badgeVariants = cva(
  "group/badge inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-transparent px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3.5!",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[0_8px_16px_-10px_rgba(25,63,91,0.7)] [a]:hover:bg-primary/90",
        secondary:
          "bg-[#eaf3f3] text-[#193f5b] ring-1 ring-inset ring-[#2c706e]/10 [a]:hover:bg-[#dcebeb]",
        destructive:
          "bg-red-50 text-red-600 ring-1 ring-inset ring-red-200/70 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:ring-destructive/30 dark:focus-visible:ring-destructive/40 [a]:hover:bg-red-100",
        outline:
          "border-[#dbe8e8] bg-white text-[#47606c] [a]:hover:bg-[#eaf3f3] [a]:hover:text-[#193f5b]",
        ghost:
          "text-[#5c7482] hover:bg-[#eaf3f3] hover:text-[#193f5b] dark:hover:bg-muted/50",
        success:
          "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70",
        warning:
          "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/70",
        info: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/70",
        link: "text-[#2c706e] underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants };
