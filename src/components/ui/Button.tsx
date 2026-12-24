import type { ComponentPropsWithRef } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: "primary" | "glass" | "warm";
};

export function Button({ variant = "primary", className, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-medium",
        "transition-transform active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
        "disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "button-primary",
        variant === "warm" && "button-warm",
        variant === "glass" && "glass",
        className,
      )}
      {...props}
    />
  );
}