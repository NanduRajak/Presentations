import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "flex min-h-24 w-full resize-none rounded-md bg-white p-3 text-sm leading-6 text-[#181713] shadow-[inset_0_0_0_1px_rgba(24,23,19,0.12)] outline-none transition-shadow placeholder:text-[#746c5d]/70 focus:shadow-[inset_0_0_0_2px_#315c54] disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      data-slot="textarea"
      {...props}
    />
  );
}

export { Textarea };
