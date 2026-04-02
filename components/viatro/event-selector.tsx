"use client";

import { useRouter } from "next/navigation";
import type { EventListItem } from "@/features/events/types";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const LIST_PLACEHOLDER = "__list__";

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
    if (eventId === LIST_PLACEHOLDER) {
      router.push("/events");
    } else {
      router.push(`/events/${eventId}`);
    }
  }

  return (
    <Select
      value={activeEventId ?? LIST_PLACEHOLDER}
      onValueChange={handleChange}
    >
      <SelectTrigger
        size="default"
        className={cn(
          "h-auto min-h-9 w-full min-w-[200px] rounded-xl border-input bg-background py-2 text-sm font-medium shadow-xs",
          className
        )}
        aria-label="Seleccionar evento"
      >
        <SelectValue placeholder="Seleccionar evento" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={LIST_PLACEHOLDER}>Seleccionar evento…</SelectItem>
        {events.map((ev) => (
          <SelectItem key={ev.id} value={ev.id}>
            {ev.name} — {ev.startDate}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
