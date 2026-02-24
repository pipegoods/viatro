import Link from "next/link";
import {
  CalendarPlus,
  DollarSign,
  LayoutDashboard,
  PlusCircle,
  Wallet,
} from "lucide-react";
import type { EventForList } from "@/features/events/types";
import type { OverviewData } from "@/features/dashboard/types";
import { EventCard } from "@/components/viatro/event-card";
import { EmptyState } from "@/components/viatro/empty-state";
import { Button } from "@/components/ui/button";
import { formatCOP } from "@/lib/utils";
import { cn } from "@/lib/utils";

type DashboardOverviewProps = {
  overview: OverviewData;
  events: EventForList[];
};

function formatCompactCOP(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  return formatCOP(value);
}

export function DashboardOverview({
  overview,
  events,
}: DashboardOverviewProps) {
  const percentUsed =
    overview.totalViaticBudget > 0
      ? Math.round(
          (overview.totalViaticUsed / overview.totalViaticBudget) * 100
        )
      : 0;

  const cards = [
    {
      label: "Eventos",
      value: String(overview.eventCount),
      icon: LayoutDashboard,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Balance total",
      value: formatCompactCOP(overview.totalBalance),
      icon: DollarSign,
      color: overview.totalBalance >= 0 ? "text-success" : "text-destructive",
      bg: overview.totalBalance >= 0 ? "bg-success/10" : "bg-destructive/10",
    },
    {
      label: "Presupuesto viáticos",
      value: formatCompactCOP(overview.totalViaticBudget),
      icon: Wallet,
      color: "text-accent",
      bg: "bg-accent/10",
    },
    {
      label: "Viáticos consumidos",
      value: formatCompactCOP(overview.totalViaticUsed),
      subtext:
        overview.totalViaticBudget > 0 ? `${percentUsed}% del total` : null,
      icon: CalendarPlus,
      color: "text-muted-foreground",
      bg: "bg-secondary",
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">
            Panel de control
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Resumen general de todos tus eventos
          </p>
        </div>
        <Button asChild>
          <Link href="/events/new">
            <PlusCircle className="size-4" />
            Nuevo evento
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((item) => (
          <div
            key={item.label}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {item.label}
              </span>
              <div
                className={cn(
                  "flex size-9 items-center justify-center rounded-xl",
                  item.bg
                )}
              >
                <item.icon className={cn("size-[18px]", item.color)} />
              </div>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold tracking-tight text-foreground">
                {item.value}
              </p>
              {"subtext" in item && item.subtext && (
                <p className="mt-1 text-xs font-medium text-muted-foreground">
                  {item.subtext}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-foreground">Tus eventos</h2>
          {events.length > 0 && (
            <Button variant="outline" size="sm" asChild>
              <Link href="/events">Ver todos</Link>
            </Button>
          )}
        </div>

        {events.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.slice(0, 6).map((event) => (
              <li key={event.id}>
                <EventCard event={event} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
