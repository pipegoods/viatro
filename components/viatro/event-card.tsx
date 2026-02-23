import Link from "next/link";
import { CalendarDays, MapPin, ChevronRight } from "lucide-react";
import type { EventForList } from "@/features/events/types";
import { Badge } from "@/components/ui/badge";
import { formatCOP } from "@/lib/utils";
import { cn } from "@/lib/utils";

type EventCardProps = {
  event: EventForList;
};

function getStatusLabel(status: EventForList["status"]) {
  switch (status) {
    case "PLANNING":
      return "Planeación";
    case "IN_PROGRESS":
      return "En curso";
    case "FINISHED":
      return "Finalizado";
    default:
      return "Evento";
  }
}

export function EventCard({ event }: EventCardProps) {
  const statusLabel = getStatusLabel(event.status);

  return (
    <Link
      href={`/events/${event.id}`}
      className={cn(
        "group flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors",
        "hover:border-primary/30 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      )}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-bold text-foreground line-clamp-1">
            {event.name}
          </h3>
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
            {formatCOP(event.balance)}
          </span>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <span className="text-xs text-muted-foreground">Viáticos</span>
          <span className="font-mono text-sm font-medium tabular-nums text-foreground">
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
