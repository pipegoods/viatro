import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getEventsForUser } from "@/features/events/queries";
import { EventCard } from "@/components/viatro/event-card";
import { EmptyState } from "@/components/viatro/empty-state";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { DirectionalTransition } from "@/components/viatro/directional-transition";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Mis eventos — Viatro",
    description:
      "Lista de tus eventos. Presupuesto, balance y viáticos en un solo lugar.",
  };
}

type EventsPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const [{ q }, events] = await Promise.all([
    searchParams,
    getEventsForUser(userId),
  ]);

  const query = q?.trim().toLowerCase() ?? "";
  const filteredEvents =
    query === ""
      ? events
      : events.filter((event) => {
          const haystack = [event.name, ...event.cities]
            .join(" ")
            .toLowerCase();
          return haystack.includes(query);
        });

  return (
    <DirectionalTransition>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">Mis eventos</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Gestiona presupuesto, gastos e ingresos de cada evento.
            </p>
            {query && (
              <p className="mt-1 text-xs text-muted-foreground">
                Mostrando resultados para{" "}
                <span className="font-medium text-foreground">“{q}”</span>
              </p>
            )}
          </div>
          <Button asChild>
            <Link href="/events/new">
              <PlusCircle className="size-4" />
              Nuevo evento
            </Link>
          </Button>
        </div>

        {filteredEvents.length === 0 ? (
          query ? (
            <EmptyState
              title="Sin resultados"
              description={`No hay eventos que coincidan con “${q?.trim() ?? ""}”. Prueba con otro término o revisa la ortografía.`}
              cta={{ label: "Ver todos los eventos", href: "/events" }}
            />
          ) : (
            <EmptyState />
          )
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <li key={event.id}>
                <EventCard event={event} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </DirectionalTransition>
  );
}
