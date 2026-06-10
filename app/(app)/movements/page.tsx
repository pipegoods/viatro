import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getAllMovementsForUser } from "@/features/movements/queries";
import { AllMovementsList } from "@/components/viatro/all-movements-list";
import { DirectionalTransition } from "@/components/viatro/directional-transition";

export const metadata: Metadata = {
  title: "Movimientos — Viatro",
  description: "Historial completo de gastos e ingresos de todos tus eventos.",
};

export default async function MovementsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const movements = await getAllMovementsForUser(userId);

  return (
    <DirectionalTransition>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">Movimientos</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Historial completo de gastos e ingresos de todos tus eventos.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card shadow-sm">
          <AllMovementsList movements={movements} />
        </div>
      </div>
    </DirectionalTransition>
  );
}
