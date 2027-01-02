"use client";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "@/lib/utils";

/** An on and off switch. */
export function Switch({ className, ...props }: Omit<SwitchPrimitive.Root.Props, "className"> & { className?: string }) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn("tap relative inline-flex h-4.5 w-8 shrink-0 items-center rounded-pill bg-foreground/20 p-0.5 outline-none transition-colors data-checked:bg-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none pointer-coarse:h-6 pointer-coarse:w-10.5", className)}
      {...props}
    >
      <SwitchPrimitive.Thumb className="block size-3.5 rounded-pill bg-background shadow-sm transition-transform data-checked:translate-x-3.5 rtl:data-checked:-translate-x-3.5 motion-reduce:transition-none pointer-coarse:size-5 pointer-coarse:data-checked:translate-x-4.5 rtl:pointer-coarse:data-checked:-translate-x-4.5" />
    </SwitchPrimitive.Root>
  );
}
