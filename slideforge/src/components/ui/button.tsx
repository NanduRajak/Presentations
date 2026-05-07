import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold outline-none transition-[background,color,box-shadow,transform] focus-visible:ring-2 focus-visible:ring-[#315c54] focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-[#181713] text-white hover:bg-[#2a2924]",
        secondary: "bg-[#f7f4ee] text-[#181713] shadow-[inset_0_0_0_1px_rgba(24,23,19,0.1)] hover:bg-[#fffaf0]",
        accent: "bg-[#d8f275] text-[#181713] hover:bg-[#cdeb5d]",
        outline: "bg-transparent text-[#181713] shadow-[inset_0_0_0_1px_rgba(24,23,19,0.18)] hover:bg-[#f7f4ee]",
        ghost: "bg-transparent text-[#181713] hover:bg-[#f7f4ee]",
        destructive: "bg-[#8a3d2a] text-white hover:bg-[#743120]",
      },
      size: {
        default: "min-h-10 px-4 py-2",
        sm: "min-h-9 rounded px-3 text-xs",
        lg: "min-h-11 px-5 py-3",
        icon: "size-10 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  asChild = false,
  className,
  size,
  variant,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      data-slot="button"
      {...props}
    />
  );
}

export { Button, buttonVariants };
