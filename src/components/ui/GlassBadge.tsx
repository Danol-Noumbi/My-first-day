import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface GlassBadgeProps {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function GlassBadge({ label, value, icon, className }: GlassBadgeProps) {
  return (
    <div className={cn("glass flex items-center gap-3 rounded-[20px] px-4 py-3", className)}>
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      <div className="min-w-0">
        <p className="text-xs">{label}</p>
        <p className="text-lg font-medium tabular-nums">{value}</p>
      </div>
    </div>
  );
}