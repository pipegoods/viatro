import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Paperclip } from "lucide-react";
import { getAllMovementsForUser } from "@/features/movements/queries";
import { CATEGORY_LABELS } from "@/features/movements/schema";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PlusCircle } from "lucide-react";
import { DirectionalTransition } from "@/components/viatro/directional-transition";

export const metadata: Metadata = {
  title: "Movimientos — Viatro",
  description: "Historial completo de gastos e ingresos de todos tus eventos.",
};

function formatCOP(value: number): string {
  const sign = value >= 0 ? "+" : "-";
  return `${sign}$${new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(Math.abs(value))}`;
}

const typeConfig = {
  expense: {
    icon: ArrowDownLeft,
    label: "Gasto",
    color: "text-accent",
    bg: "bg-accent/10",
  },
  income: {
    icon: ArrowUpRight,
    label: "Ingreso",
    color: "text-success",
    bg: "bg-success/10",
  },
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
        {movements.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
            <p className="text-sm font-medium text-muted-foreground">
              Aún no hay movimientos
            </p>
            <p className="max-w-sm text-xs text-muted-foreground">
              Agrega tu primer gasto o ingreso desde el dashboard de un evento.
            </p>
            <Button asChild className="mt-2">
              <Link href="/events">
                <PlusCircle className="size-4" />
                Ir a eventos
              </Link>
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-1 p-5">
            {movements.map((m) => {
              const config = typeConfig[m.type];
              const Icon = config.icon;
              const signedAmount = m.type === "income" ? m.amount : -m.amount;
              return (
                <Link
                  key={m.id}
                  href={`/events/${m.eventId}`}
                  className="flex items-center gap-4 rounded-xl px-4 py-3 transition-colors hover:bg-muted/50"
                >
                  <div
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl",
                      config.bg
                    )}
                  >
                    <Icon className={cn("size-[18px]", config.color)} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {m.description || "Sin descripción"}
                      </span>
                      {m.hasAttachment && m.attachmentUrl && (
                        <a
                          href={m.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="shrink-0 rounded p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          title="Ver comprobante"
                          aria-label="Ver comprobante"
                        >
                          <Paperclip className="size-3.5" />
                        </a>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {config.label} ·{" "}
                      {CATEGORY_LABELS[
                        m.category as keyof typeof CATEGORY_LABELS
                      ] ?? m.category}
                      {m.city ? ` · ${m.city}` : ""}
                    </span>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={cn(
                        "font-mono text-sm font-semibold tabular-nums",
                        m.type === "income" ? "text-success" : "text-foreground"
                      )}
                    >
                      {formatCOP(signedAmount)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {m.eventName}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {m.date}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
    </DirectionalTransition>
  );
}
