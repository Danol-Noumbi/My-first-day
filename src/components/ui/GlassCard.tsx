import type { ComponentPropsWithRef } from "react";
import { cn } from "@/lib/utils";

export function GlassCard({ className, ...props }: ComponentPropsWithRef<"div">) {
  return <div className={cn("glass-premium rounded-2xl p-4", className)} {...props} />;
}