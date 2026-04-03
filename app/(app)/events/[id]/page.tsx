import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { DashboardShell } from "@/components/viatro/dashboard-shell";
import { getDashboardData } from "@/features/dashboard/services/getDashboardData";
import { getEventById, getEventsForUser } from "@/features/events/queries";
import { prisma } from "@/lib/db";
import { DirectionalTransition } from "@/components/viatro/directional-transition";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const { userId } = await auth();
  if (!userId) return { title: "Evento — Viatro" };

  const event = await getEventById(id, userId);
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

  const [data, events, billingProfiles] = await Promise.all([
    getDashboardData(userId, id),
    getEventsForUser(userId),
    prisma.billingProfile.findMany({
      where: { userId },
      orderBy: { label: "asc" },
    }),
  ]);

  if (!data.activeEvent || data.activeEvent.id !== id) {
    notFound();
  }

  return (
    <DirectionalTransition>
      <DashboardShell
        summary={data.summary}
        activeEvent={data.activeEvent}
        movements={data.movements}
        events={events}
        activeEventId={data.activeEvent.id}
        billingProfiles={billingProfiles}
      />
    </DirectionalTransition>
  );
}
