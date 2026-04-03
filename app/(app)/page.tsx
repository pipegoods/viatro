import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getEventsForUser } from "@/features/events/queries";
import { DashboardOverview } from "@/components/viatro/dashboard-overview";
import { DirectionalTransition } from "@/components/viatro/directional-transition";

export const metadata: Metadata = {
  title: "Panel de control — Viatro",
  description:
    "Resumen general de tus eventos. Viáticos, balance y gestión financiera.",
};

export default async function HomePage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const events = await getEventsForUser(userId);

  const overview = {
    eventCount: events.length,
    totalBalance: events.reduce((s, e) => s + e.balance, 0),
    totalViaticBudget: events.reduce((s, e) => s + e.viaticBudget, 0),
    totalViaticUsed: events.reduce((s, e) => s + e.viaticUsed, 0),
  };

  return (
    <DirectionalTransition>
      <DashboardOverview overview={overview} events={events} />
    </DirectionalTransition>
  );
}
