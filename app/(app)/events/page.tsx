import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getEventsForUser } from "@/features/events/queries";
import { EventCard } from "@/components/viatro/event-card";
import { EmptyState } from "@/components/viatro/empty-state";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Mis eventos — Viatro",
    description:
      "Lista de tus eventos. Presupuesto, balance y viáticos en un solo lugar.",
  };
}

export default async function EventsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const events = await getEventsForUser(userId);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">Mis eventos</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Gestiona presupuesto, gastos e ingresos de cada evento.
          </p>
        </div>
        <Button asChild>
          <Link href="/events/new">
            <PlusCircle className="size-4" />
            Nuevo evento
          </Link>
        </Button>
      </div>

      {events.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <li key={event.id}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
