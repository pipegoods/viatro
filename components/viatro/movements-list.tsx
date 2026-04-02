"use client";

import { useReducer, useTransition, useEffect, useCallback } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Paperclip,
  PlusCircle,
  Upload,
  Pencil,
  Trash2,
} from "lucide-react";
import type {
  EventForDashboard,
  MovementForDashboard,
} from "@/features/dashboard/types";
import type { BillingProfileForUI } from "@/features/billing/schema";
import { CreateMovementSheet } from "@/components/viatro/create-movement-sheet";
import { EditMovementSheet } from "@/components/viatro/edit-movement-sheet";
import { deleteMovementAction } from "@/app/actions/movements";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type MovementType = "expense" | "income";

type Movement = MovementForDashboard;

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
};

type MovementRowProps = {
  movement: Movement;
  onEdit: (movement: Movement) => void;
  onDelete: (movement: Movement) => void;
  isDeleting?: boolean;
};

function MovementRow({
  movement,
  onEdit,
  onDelete,
  isDeleting,
}: MovementRowProps) {
  const config = typeConfig[movement.type];
  const Icon = config.icon;
  const signedAmount =
    movement.type === "income" ? movement.amount : -movement.amount;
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
          {movement.hasAttachment && movement.attachmentUrl ? (
            <a
              href={movement.attachmentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 rounded p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              title="Ver comprobante"
              aria-label="Ver comprobante"
            >
              <Paperclip className="size-3.5" />
            </a>
          ) : movement.hasAttachment ? (
            <Paperclip className="size-3.5 shrink-0 text-muted-foreground" />
          ) : null}
        </div>
        <span className="text-xs text-muted-foreground">
          {config.label} · {movement.category}
          {movement.city ? ` · ${movement.city}` : ""}
        </span>
      </div>
      <div className="flex flex-col items-end gap-1">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "font-mono text-sm font-semibold tabular-nums",
              movement.type === "income" ? "text-success" : "text-foreground"
            )}
          >
            {formatCOP(signedAmount)}
          </span>
          <button
            type="button"
            onClick={() => onEdit(movement)}
            className="rounded-md p-1 text-muted-foreground hover:bg-muted"
            aria-label="Editar movimiento"
          >
            <Pencil className="size-3.5" />
          </button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                type="button"
                className="rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                aria-label="Eliminar movimiento"
                disabled={isDeleting}
              >
                <Trash2 className="size-3.5" />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar este movimiento?</AlertDialogTitle>
                <AlertDialogDescription>
                  Se borrará este movimiento y dejará de afectar tu balance y
                  saldo de viáticos. Esta acción no se puede deshacer.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => onDelete(movement)}
                  disabled={isDeleting}
                >
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        {movement.billingLabel && (
          <span className="text-[11px] text-muted-foreground">
            Facturar a: {movement.billingLabel}
          </span>
        )}
        <span className="text-xs text-muted-foreground">{movement.date}</span>
      </div>
    </div>
  );
}

type MovementsListProps = {
  movements: MovementForDashboard[];
  activeEvent: EventForDashboard;
  billingProfiles: BillingProfileForUI[];
};

export function MovementsListSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-4 p-5 pb-0 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-9 w-44 rounded-md" />
      </div>
      <div className="px-5 pt-4">
        <Skeleton className="mb-4 h-9 w-48 rounded-lg" />
        <div className="flex flex-col gap-1 pb-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-4 rounded-xl px-4 py-3"
            >
              <Skeleton className="size-10 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <div className="flex flex-col items-end gap-1">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MovementsList({
  movements,
  activeEvent,
  billingProfiles,
}: MovementsListProps) {
  const [isPending, startTransition] = useTransition();
  const [state, dispatch] = useReducer(
    (
      current: {
        sheetOpen: boolean;
        editOpen: boolean;
        movementToEdit: MovementForDashboard | null;
        deletingId: string | null;
        tab: "all" | "expense" | "income";
      },
      action:
        | { type: "openCreate" }
        | { type: "closeCreate" }
        | { type: "openEdit"; movement: MovementForDashboard }
        | { type: "setEditOpen"; open: boolean }
        | { type: "setDeletingId"; id: string | null }
        | { type: "setTab"; tab: "all" | "expense" | "income" }
    ) => {
      switch (action.type) {
        case "openCreate":
          return { ...current, sheetOpen: true };
        case "closeCreate":
          return { ...current, sheetOpen: false };
        case "openEdit":
          return {
            ...current,
            editOpen: true,
            movementToEdit: action.movement,
          };
        case "setEditOpen":
          return {
            ...current,
            editOpen: action.open,
            movementToEdit: action.open ? current.movementToEdit : null,
          };
        case "setDeletingId":
          return { ...current, deletingId: action.id };
        case "setTab":
          return { ...current, tab: action.tab };
      }
    },
    {
      sheetOpen: false,
      editOpen: false,
      movementToEdit: null,
      deletingId: null,
      tab: "all",
    }
  );
  const filtered =
    state.tab === "all"
      ? movements
      : movements.filter((m) => m.type === state.tab);

  const handleKeydown = useCallback(
    (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      if (e.key === "Escape") {
        if (state.editOpen) {
          dispatch({ type: "setEditOpen", open: false });
        } else if (state.sheetOpen) {
          dispatch({ type: "closeCreate" });
        }
      }

      if (e.key === "n" && !e.metaKey && !e.ctrlKey && !e.altKey && !isInput) {
        e.preventDefault();
        dispatch({ type: "openCreate" });
      }
    },
    [state.editOpen, state.sheetOpen]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [handleKeydown]);

  function handleEdit(movement: MovementForDashboard) {
    dispatch({ type: "openEdit", movement });
  }

  function handleDelete(movement: MovementForDashboard) {
    dispatch({ type: "setDeletingId", id: movement.id });
    startTransition(async () => {
      const result = await deleteMovementAction(movement.id);
      if (!result.success && result.formError) {
        toast.error(result.formError);
      }
      dispatch({ type: "setDeletingId", id: null });
    });
  }

  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-4 p-5 pb-0 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-base font-bold text-foreground">Movimientos</h3>
        <Button
          type="button"
          onClick={() => dispatch({ type: "openCreate" })}
          aria-label="Agregar movimiento"
        >
          <PlusCircle className="size-4" />
          Agregar movimiento
        </Button>
      </div>
      <div className="px-5 pt-4">
        <Tabs
          value={state.tab}
          onValueChange={(value) => {
            if (value === "all" || value === "expense" || value === "income") {
              dispatch({ type: "setTab", tab: value });
            }
          }}
        >
          <TabsList className="bg-muted">
            <TabsTrigger value="all">Todos</TabsTrigger>
            <TabsTrigger value="expense">Gastos</TabsTrigger>
            <TabsTrigger value="income">Ingresos</TabsTrigger>
          </TabsList>
          <TabsContent value={state.tab} className="mt-2">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-primary/30 bg-muted/30 px-6 py-8 text-center">
                <p className="text-sm font-medium text-muted-foreground">
                  Aún no hay movimientos en esta vista
                </p>
                <p className="max-w-sm text-xs text-muted-foreground">
                  Agrega tu primer gasto o ingreso para ver cómo cambia el saldo
                  de viáticos y el balance del evento.
                </p>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => dispatch({ type: "openCreate" })}
                >
                  <PlusCircle className="mr-1.5 size-3.5" />
                  Agregar movimiento
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-1 pb-4">
                {filtered.map((m) => (
                  <MovementRow
                    key={m.id}
                    movement={m}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    isDeleting={isPending && state.deletingId === m.id}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
      {state.sheetOpen && (
        <CreateMovementSheet
          event={activeEvent}
          billingProfiles={billingProfiles}
          open={state.sheetOpen}
          onOpenChange={(open) =>
            dispatch({ type: open ? "openCreate" : "closeCreate" })
          }
        />
      )}
      {state.movementToEdit && (
        <EditMovementSheet
          event={activeEvent}
          movement={state.movementToEdit}
          billingProfiles={billingProfiles}
          open={state.editOpen}
          onOpenChange={(open) => dispatch({ type: "setEditOpen", open })}
        />
      )}
      <div className="border-t border-border p-5">
        <button
          type="button"
          onClick={() => dispatch({ type: "openCreate" })}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/30 bg-muted/30 px-6 py-8 text-center transition-colors hover:border-primary/50 hover:bg-muted/50"
        >
          <Upload className="size-6 text-primary/60" />
          <p className="text-sm font-medium text-muted-foreground">
            Nuevo movimiento con comprobante
          </p>
          <p className="text-xs text-muted-foreground/70">
            PDF, PNG o JPG hasta 10 MB
          </p>
        </button>
      </div>
    </div>
  );
}
