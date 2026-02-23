"use client";

import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Coins,
  Paperclip,
  PlusCircle,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type MovementType = "expense" | "income" | "allowance";

interface Movement {
  id: number;
  type: MovementType;
  category: string;
  description: string;
  amount: number;
  date: string;
  hasAttachment: boolean;
  city?: string;
}

const movements: Movement[] = [
  {
    id: 1,
    type: "expense",
    category: "Venue",
    description: "Anticipo centro de convenciones",
    amount: -2_500_000,
    date: "20 feb 2026",
    hasAttachment: true,
    city: "Bogotá",
  },
  {
    id: 2,
    type: "income",
    category: "Patrocinio",
    description: "Patrocinador oro - TechCorp",
    amount: 8_000_000,
    date: "18 feb 2026",
    hasAttachment: true,
  },
  {
    id: 3,
    type: "expense",
    category: "Catering",
    description: "Almuerzos 3 días",
    amount: -1_600_000,
    date: "15 feb 2026",
    hasAttachment: false,
    city: "Bogotá",
  },
  {
    id: 4,
    type: "income",
    category: "Venta de entradas",
    description: "Lote early bird",
    amount: 6_200_000,
    date: "12 feb 2026",
    hasAttachment: true,
  },
  {
    id: 5,
    type: "allowance",
    category: "Transporte",
    description: "Viático ponente",
    amount: -2_500_000,
    date: "10 feb 2026",
    hasAttachment: false,
    city: "Medellín",
  },
];

function formatCOP(value: number): string {
  const sign = value >= 0 ? "+" : "-";
  return `${sign}$${new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(Math.abs(value))}`;
}

const typeConfig: Record<
  MovementType,
  { icon: typeof ArrowDownLeft; label: string; color: string; bg: string }
> = {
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
  allowance: {
    icon: Coins,
    label: "Viático",
    color: "text-primary",
    bg: "bg-primary/10",
  },
};

function MovementRow({ movement }: { movement: Movement }) {
  const config = typeConfig[movement.type];
  const Icon = config.icon;
  return (
    <div className="flex items-center gap-4 rounded-xl px-4 py-3 transition-colors hover:bg-muted/50">
      <div
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          config.bg
        )}
      >
        <Icon className={cn("size-[18px]", config.color)} />
      </div>
      <div className="min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-semibold text-foreground">
            {movement.description}
          </span>
          {movement.hasAttachment && (
            <Paperclip className="size-3.5 shrink-0 text-muted-foreground" />
          )}
        </div>
        <span className="text-xs text-muted-foreground">
          {config.label} · {movement.category}
          {movement.city ? ` · ${movement.city}` : ""}
        </span>
      </div>
      <div className="flex flex-col items-end gap-0.5">
        <span
          className={cn(
            "font-mono text-sm font-semibold tabular-nums",
            movement.type === "income" ? "text-success" : "text-foreground"
          )}
        >
          {formatCOP(movement.amount)}
        </span>
        <span className="text-xs text-muted-foreground">{movement.date}</span>
      </div>
    </div>
  );
}

export function MovementsList() {
  const [tab, setTab] = useState("all");
  const filtered =
    tab === "all" ? movements : movements.filter((m) => m.type === tab);
  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-4 p-5 pb-0 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-base font-bold text-foreground">Movimientos</h3>
        <button className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
          <PlusCircle className="size-4" />
          Agregar movimiento
        </button>
      </div>
      <div className="px-5 pt-4">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="bg-muted">
            <TabsTrigger value="all">Todos</TabsTrigger>
            <TabsTrigger value="expense">Gastos</TabsTrigger>
            <TabsTrigger value="income">Ingresos</TabsTrigger>
            <TabsTrigger value="allowance">Viáticos</TabsTrigger>
          </TabsList>
          <TabsContent value={tab} className="mt-2">
            <div className="flex flex-col gap-1 pb-4">
              {filtered.map((m) => (
                <MovementRow key={m.id} movement={m} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
      <div className="border-t border-border p-5">
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/30 bg-muted/30 px-6 py-8 text-center transition-colors hover:border-primary/50 hover:bg-muted/50">
          <Upload className="size-6 text-primary/60" />
          <p className="text-sm font-medium text-muted-foreground">
            Arrastra un comprobante aquí o{" "}
            <span className="cursor-pointer text-primary underline underline-offset-2">
              busca
            </span>
          </p>
          <p className="text-xs text-muted-foreground/70">
            PDF, PNG o JPG hasta 10 MB
          </p>
        </div>
      </div>
    </div>
  );
}
