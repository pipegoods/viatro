import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { DashboardShell } from "@/components/viatro/dashboard-shell";
import { getDashboardData } from "@/features/dashboard/services/getDashboardData";
import { getEventsForUser } from "@/features/events/queries";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const { userId } = await auth();
  if (!userId) return { title: "Evento — Viatro" };

  const [data] = await Promise.all([
    getDashboardData(userId, id),
    getEventsForUser(userId),
  ]);

  const event = data.activeEvent;
  if (!event) return { title: "Evento — Viatro" };

  return {
    title: `${event.name} — Viatro`,
    description: `Dashboard del evento ${event.name}. Viáticos, gastos e ingresos.`,
  };
}

export default async function EventDashboardPage({ params }: PageProps) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { id } = await params;

  const [data, events] = await Promise.all([
    getDashboardData(userId, id),
    getEventsForUser(userId),
  ]);

  if (!data.activeEvent || data.activeEvent.id !== id) {
    notFound();
  }

  return (
    <DashboardShell
      summary={data.summary}
      activeEvent={data.activeEvent}
      movements={data.movements}
      events={events}
      activeEventId={data.activeEvent.id}
    />
  );
}
