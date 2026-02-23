"use client";

import { useRouter } from "next/navigation";
import type { EventListItem } from "@/features/events/types";
import { cn } from "@/lib/utils";

type EventSelectorProps = {
  events: EventListItem[];
  activeEventId: string | null;
  className?: string;
};

export function EventSelector({
  events,
  activeEventId,
  className,
}: EventSelectorProps) {
  const router = useRouter();

  if (events.length === 0) return null;

  function handleChange(eventId: string) {
    if (eventId) {
      router.push(`/events/${eventId}`);
    } else {
      router.push("/events");
    }
  }

  return (
    <select
      value={activeEventId ?? ""}
      onChange={(e) => handleChange(e.target.value)}
      className={cn(
        "rounded-xl border border-input bg-background px-3 py-2 text-sm font-medium text-foreground shadow-xs focus:outline-none focus:ring-2 focus:ring-ring",
        className
      )}
      aria-label="Seleccionar evento"
    >
      <option value="">Seleccionar evento…</option>
      {events.map((ev) => (
        <option key={ev.id} value={ev.id}>
          {ev.name} — {ev.startDate}
        </option>
      ))}
    </select>
  );
}
