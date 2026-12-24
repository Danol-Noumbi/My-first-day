"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface PickItem {
  value: number;
  label: string;
  ariaLabel?: string;
  disabled: boolean;
  selected: boolean;
}

interface PickGridProps {
  label: string;
  items: PickItem[];
  columns: number;
  /** Cases vides avant le premier élément (calendrier). */
  offset?: number;
  /** Élément visé si rien n'est sélectionné. */
  preferred?: number;
  autoFocus: boolean;
  onPick: (value: number) => void;
}

/** Grille de boutons : Tab entre et sort, les flèches se déplacent à l'intérieur. */
export function PickGrid({ label, items, columns, offset = 0, preferred, autoFocus, onPick }: PickGridProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(() => {
    const enabled = items.filter((item) => !item.disabled);
    const start =
      enabled.find((item) => item.selected) ??
      enabled.find((item) => item.value === preferred) ??
      enabled[0];
    return start?.value;
  });
  const focusOnMount = useRef(autoFocus);

  useEffect(() => {
    const current = ref.current?.querySelector<HTMLButtonElement>('[tabindex="0"]');
    if (focusOnMount.current) current?.focus({ preventScroll: true });
    current?.scrollIntoView({ block: "nearest" });
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -columns,
      ArrowDown: columns,
    };
    const move = moves[event.key];
    if (!move || focused === undefined) return;
    event.preventDefault();
    const index = items.findIndex((item) => item.value === focused) + move;
    const next = items[index];
    if (!next || next.disabled) return;
    setFocused(next.value);
    ref.current?.querySelectorAll("button")[index]?.focus();
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      onKeyDown={onKeyDown}
      className="grid gap-1 p-1"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: offset }, (_, i) => (
        <span key={i} />
      ))}
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          disabled={item.disabled}
          tabIndex={item.value === focused ? 0 : -1}
          aria-label={item.ariaLabel}
          aria-pressed={item.selected}
          onFocus={() => setFocused(item.value)}
          onClick={() => onPick(item.value)}
          className={cn(
            "min-h-11 cursor-pointer rounded-xl text-sm tabular-nums",
            "disabled:cursor-default disabled:opacity-30",
            item.selected ? "bg-(--accent-warm) font-medium" : "enabled:hover:bg-white",
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}