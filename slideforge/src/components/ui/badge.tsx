import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em]",
  {
    variants: {
      variant: {
        default: "bg-[#181713] text-white",
        secondary: "bg-[#f7f4ee] text-[#5f584b]",
        accent: "bg-[#d8f275] text-[#181713]",
        warning: "bg-[#f1c84b] text-[#181713]",
        outline: "text-[#5f584b] shadow-[inset_0_0_0_1px_rgba(24,23,19,0.14)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      className={cn(badgeVariants({ variant, className }))}
      data-slot="badge"
      {...props}
    />
  );
}

export { Badge, badgeVariants };
