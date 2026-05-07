import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "flex min-h-11 w-full rounded-md bg-white px-3 text-sm text-[#181713] shadow-[inset_0_0_0_1px_rgba(24,23,19,0.12)] outline-none transition-shadow placeholder:text-[#746c5d]/70 focus:shadow-[inset_0_0_0_2px_#315c54] disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      data-slot="input"
      type={type}
      {...props}
    />
  );
}

export { Input };
