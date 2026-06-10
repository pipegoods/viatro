"use client";

import { createElement, useMemo, useState } from "react";
import Link from "next/link";
import { Paperclip, PlusCircle } from "lucide-react";
import type { MovementForGlobalList } from "@/features/movements/queries";
import {
  getCategoryIcon,
  getCategoryLabel,
} from "@/features/movements/category-ui";
import {
  DEFAULT_MOVEMENT_SORT,
  sortMovements,
  type MovementSortKey,
} from "@/features/movements/sort";
import { MovementSortSelect } from "@/components/viatro/movement-sort-select";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { dianInvoiceUrl } from "@/lib/dian";

type AllMovementsListProps = {
  movements: MovementForGlobalList[];
};

const typeConfig = {
  expense: {
    label: "Gasto",
    color: "text-accent",
    bg: "bg-accent/10",
  },
  income: {
    label: "Ingreso",
    color: "text-success",
    bg: "bg-success/10",
  },
} as const;

function formatCOP(value: number): string {
  const sign = value >= 0 ? "+" : "-";
  return `${sign}$${new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(Math.abs(value))}`;
}

export function AllMovementsList({ movements }: AllMovementsListProps) {
  const [sort, setSort] = useState<MovementSortKey>(DEFAULT_MOVEMENT_SORT);

  const sortedMovements = useMemo(
    () => sortMovements(movements, sort),
    [movements, sort]
  );

  if (movements.length === 0) {
    return (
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
    );
  }

  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <MovementSortSelect value={sort} onChange={setSort} id="all-movements-sort" />
      </div>
      <div className="flex flex-col gap-1">
        {sortedMovements.map((m) => {
          const config = typeConfig[m.type];
          const signedAmount = m.type === "income" ? m.amount : -m.amount;

          return (
            <div
              key={m.id}
              className="flex items-center gap-4 rounded-xl px-4 py-3 transition-colors hover:bg-muted/50"
            >
              <Link
                href={`/events/${m.eventId}`}
                className="flex min-w-0 flex-1 items-center gap-4"
              >
                <div
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-xl",
                    config.bg
                  )}
                  aria-hidden
                >
                  {createElement(getCategoryIcon(m.category), {
                    className: cn("size-[18px]", config.color),
                  })}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {m.description || "Sin descripción"}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {config.label} · {getCategoryLabel(m.category)}
                    {m.city ? ` · ${m.city}` : ""}
                  </span>
                </div>
              </Link>
              {m.hasAttachment && m.attachmentUrl ? (
                <a
                  href={m.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  title="Ver comprobante"
                  aria-label="Ver comprobante"
                >
                  <Paperclip className="size-3.5" />
                </a>
              ) : null}
              {m.cufe ? (
                <a
                  href={dianInvoiceUrl(m.cufe)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-primary transition-colors hover:bg-primary/20"
                  title="Ver factura en la DIAN"
                  aria-label="Ver factura en la DIAN"
                >
                  DIAN
                </a>
              ) : null}
              <Link
                href={`/events/${m.eventId}`}
                className="flex shrink-0 flex-col items-end gap-1"
              >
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
                <span className="text-xs text-muted-foreground">{m.date}</span>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
