"use client";

import { startTransition, addTransitionType, ViewTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, MapPin, ChevronRight } from "lucide-react";
import type { EventForList } from "@/features/events/types";
import { Badge } from "@/components/ui/badge";
import { getStatusLabel } from "@/lib/event-status";
import { formatCompactCOP } from "@/lib/format";
import { cn } from "@/lib/utils";

type EventCardProps = {
  event: EventForList;
};

export function EventCard({ event }: EventCardProps) {
  const router = useRouter();
  const statusLabel = getStatusLabel(event.status);

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    // Allow modifier-key clicks (open in new tab, etc.) to behave normally
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    startTransition(() => {
      addTransitionType("nav-forward");
      router.push(`/events/${event.id}`);
    });
  }

  return (
    <Link
      href={`/events/${event.id}`}
      onClick={handleClick}
      className={cn(
        "group flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors",
        "hover:border-primary/30 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      )}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <ViewTransition
            name={`event-name-${event.id}`}
            share="text-morph"
            default="none"
          >
            <h3 className="line-clamp-1 text-lg font-bold text-foreground">
              {event.name}
            </h3>
          </ViewTransition>
          <Badge
            variant="secondary"
            className="shrink-0 rounded-full border-primary/20 bg-primary/10 text-primary"
          >
            {statusLabel}
          </Badge>
        </div>
        {event.cities.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4 shrink-0 text-primary" />
            <span className="line-clamp-1">{event.cities.join(", ")}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="size-4 shrink-0 text-primary" />
          <span>
            {event.startDate} — {event.endDate}
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3 border-t border-border pt-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs text-muted-foreground">Balance</span>
          <span
            className={cn(
              "font-mono text-sm font-medium tabular-nums",
              event.balance >= 0 ? "text-foreground" : "text-destructive"
            )}
          >
            {formatCompactCOP(event.balance)}
          </span>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <span className="text-xs text-muted-foreground">Viáticos</span>
          <span className="font-mono text-sm font-medium text-foreground tabular-nums">
            {event.viaticPercent}%
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end gap-1 text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
        Ver dashboard
        <ChevronRight className="size-4" />
      </div>
    </Link>
  );
}
