import {
  Coins,
  DollarSign,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { SummaryData } from "@/features/dashboard/types";
import { cn } from "@/lib/utils";

function formatCOP(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(value);
}

type SummaryCardsProps = {
  summary: SummaryData;
};

export function SummaryCards({ summary }: SummaryCardsProps) {
  const percentUsed =
    summary.viaticBudget > 0
      ? Math.round((summary.viaticUsed / summary.viaticBudget) * 100)
      : 0;

  const cards = [
    {
      label: "Presupuesto de viáticos",
      value: formatCOP(summary.viaticBudget),
      icon: Wallet,
      trend: null as "up" | "down" | null,
      trendText: null as string | null,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Saldo de viáticos",
      value: formatCOP(summary.viaticRemaining),
      icon: Coins,
      trend: summary.viaticRemaining >= 0 ? ("up" as const) : ("down" as const),
      trendText:
        summary.viaticBudget > 0
          ? `${percentUsed}% consumido del presupuesto`
          : "Sin presupuesto definido",
      color: summary.viaticRemaining >= 0 ? "text-success" : "text-destructive",
      bg: summary.viaticRemaining >= 0 ? "bg-success/10" : "bg-destructive/10",
    },
    {
      label: "Viáticos consumidos",
      value: formatCOP(summary.viaticUsed),
      icon: TrendingDown,
      trend: "down" as const,
      trendText:
        summary.viaticBudget > 0
          ? `de ${formatCOP(summary.viaticBudget)} presupuestados`
          : null,
      color: "text-accent",
      bg: "bg-accent/10",
    },
    {
      label: "Ingresos",
      value: formatCOP(summary.incomes),
      icon: TrendingUp,
      trend: summary.incomes >= 0 ? ("up" as const) : ("down" as const),
      trendText:
        summary.incomes >= 0
          ? "Ingresos totales del evento"
          : "Sin ingresos registrados",
      color: "text-success",
      bg: "bg-success/10",
    },
    {
      label: "Balance",
      value: formatCOP(summary.balance),
      icon: DollarSign,
      trend: summary.balance >= 0 ? ("up" as const) : ("down" as const),
      trendText: summary.withinBudget
        ? "Dentro del presupuesto de viáticos"
        : "Presupuesto de viáticos excedido",
      color: "text-foreground",
      bg: "bg-secondary",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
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
            {item.trendText && (
              <p
                className={cn(
                  "mt-1 text-xs font-medium",
                  item.trend === "up"
                    ? "text-success"
                    : item.trend === "down"
                      ? "text-accent"
                      : "text-muted-foreground"
                )}
              >
                {item.trendText}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
