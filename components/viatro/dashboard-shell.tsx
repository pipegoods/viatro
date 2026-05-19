"use client";

import { Suspense } from "react";
import type {
  EventForDashboard,
  MovementForDashboard,
  SummaryData,
} from "@/features/dashboard/types";
import type { BillingProfileForUI } from "@/features/billing/schema";
import type { EventListItem } from "@/features/events/types";
import { SummaryCards } from "@/components/viatro/summary-cards";
import { EventDetails } from "@/components/viatro/event-details";
import { EventSelector } from "@/components/viatro/event-selector";
import { MovementsList } from "@/components/viatro/movements-list";
import { EmptyState } from "@/components/viatro/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EventClosedBanner } from "@/components/viatro/event-closed-banner";
import { isEventClosed } from "@/lib/event-access";

type DashboardShellProps = {
  summary: SummaryData | null;
  activeEvent: EventForDashboard | null;
  movements: MovementForDashboard[];
  events: EventListItem[];
  activeEventId: string | null;
  billingProfiles: BillingProfileForUI[];
};

export function DashboardShell({
  summary,
  activeEvent,
  movements,
  events,
  activeEventId,
  billingProfiles,
}: DashboardShellProps) {
  const hasEvent = Boolean(activeEvent && summary);
  const eventClosed = activeEvent ? isEventClosed(activeEvent.status) : false;

  return (
    <div className="flex flex-col gap-6">
      {hasEvent && summary && activeEvent ? (
        <>
          {eventClosed && <EventClosedBanner />}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Suspense
              fallback={
                <Skeleton
                  className="h-10 min-w-[200px] rounded-xl border border-input"
                  aria-hidden
                />
              }
            >
              <EventSelector
                events={events}
                activeEventId={activeEventId}
                className="min-w-[200px]"
              />
            </Suspense>
          </div>
          <SummaryCards summary={summary} />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <EventDetails event={activeEvent} />
            </div>
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary/30 bg-card/50 p-6">
              <p className="text-sm font-medium text-muted-foreground">
                ¿Otro evento?
              </p>
              <Button asChild variant="outline" className="mt-3">
                <Link href="/events/new">
                  <PlusCircle className="size-4" />
                  Nuevo evento
                </Link>
              </Button>
            </div>
          </div>
          <MovementsList
            movements={movements}
            activeEvent={activeEvent}
            billingProfiles={billingProfiles}
            eventClosed={eventClosed}
          />
        </>
      ) : (
        <>
          {events.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Suspense
                fallback={
                  <Skeleton
                    className="h-10 min-w-[200px] rounded-xl border border-input"
                    aria-hidden
                  />
                }
              >
                <EventSelector
                  events={events}
                  activeEventId={activeEventId}
                  className="min-w-[200px]"
                />
              </Suspense>
            </div>
          )}
          <EmptyState
            title={
              events.length > 0
                ? "Selecciona un evento"
                : "Aún no tienes eventos"
            }
            description={
              events.length > 0
                ? "Elige un evento en el selector de arriba para ver su resumen y movimientos."
                : "Crea tu primer evento para llevar presupuesto, gastos e ingresos en un solo lugar."
            }
            cta={
              events.length > 0
                ? { label: "Ir a mis eventos", href: "/events" }
                : { label: "Crear mi primer evento", href: "/events/new" }
            }
          />
        </>
      )}
    </div>
  );
}
