import { DollarSign, TrendingDown, TrendingUp, Wallet } from "lucide-react";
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

const summaryData = [
  {
    label: "Presupuesto de viáticos",
    value: formatCOP(5_000_000),
    icon: Wallet,
    trend: null,
    trendText: null,
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    label: "Viáticos consumidos",
    value: formatCOP(2_450_000),
    icon: TrendingDown,
    trend: "down" as const,
    trendText: "49% del presupuesto",
    color: "text-accent",
    bg: "bg-accent/10",
  },
  {
    label: "Ingresos",
    value: formatCOP(18_200_000),
    icon: TrendingUp,
    trend: "up" as const,
    trendText: "+$5.75M neto",
    color: "text-success",
    bg: "bg-success/10",
  },
  {
    label: "Balance",
    value: formatCOP(5_750_000),
    icon: DollarSign,
    trend: "up" as const,
    trendText: "Dentro del presupuesto",
    color: "text-foreground",
    bg: "bg-secondary",
  },
];

export function SummaryCards() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {summaryData.map((item) => (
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
