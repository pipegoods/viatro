'use client';

import { useActionState } from "react";
import { PlusCircle } from "lucide-react";
import type { CreateEventState } from "@/app/actions";
import { createEventAction } from "@/app/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function NewEventCard() {
  const initialState: CreateEventState = {
    success: false,
  };

  const [state, formAction, isPending] = useActionState(
    createEventAction,
    initialState
  );

  return (
    <div className="flex flex-col gap-4 rounded-2xl border-2 border-dashed border-primary/30 bg-card/50 p-6 text-left shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/10">
          <PlusCircle className="size-5 text-primary" />
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-foreground">
            Crear nuevo evento
          </span>
          <span className="text-xs text-muted-foreground">
            Define nombre, fechas y presupuesto de viáticos.
          </span>
        </div>
      </div>

      <form className="flex flex-col gap-3" action={formAction}>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">Nombre del evento</Label>
          <Input
            id="name"
            name="name"
            placeholder="Ej. Conferencia Tech 2026"
            required
          />
          {state.fieldErrors?.name && (
            <p className="text-xs text-destructive">
              {state.fieldErrors.name.join(", ")}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="description">Descripción (opcional)</Label>
          <Textarea
            id="description"
            name="description"
            placeholder="Breve descripción del evento"
            rows={2}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="cities">Ciudades</Label>
          <Input
            id="cities"
            name="cities"
            placeholder="Ej. Bogotá, Medellín"
            required
          />
          {state.fieldErrors?.cities && (
            <p className="text-xs text-destructive">
              {state.fieldErrors.cities.join(", ")}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="startDate">Fecha de inicio</Label>
            <Input id="startDate" name="startDate" type="date" required />
            {state.fieldErrors?.startDate && (
              <p className="text-xs text-destructive">
                {state.fieldErrors.startDate.join(", ")}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="endDate">Fecha de fin</Label>
            <Input id="endDate" name="endDate" type="date" required />
            {state.fieldErrors?.endDate && (
              <p className="text-xs text-destructive">
                {state.fieldErrors.endDate.join(", ")}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="viaticBudget">Presupuesto de viáticos (COP)</Label>
          <Input
            id="viaticBudget"
            name="viaticBudget"
            type="number"
            min={0}
            step={1000}
            placeholder="Ej. 5000000"
            required
          />
          {state.fieldErrors?.viaticBudget && (
            <p className="text-xs text-destructive">
              {state.fieldErrors.viaticBudget.join(", ")}
            </p>
          )}
        </div>

        {state.formError && !state.success && (
          <p className="text-xs text-destructive">{state.formError}</p>
        )}
        {state.success && (
          <p className="text-xs text-success">
            Evento creado correctamente. Actualizando vista…
          </p>
        )}

        <button
          type="submit"
          className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isPending}
        >
          {isPending ? (
            "Creando evento…"
          ) : (
            <>
              <PlusCircle className="size-4" />
              Crear evento
            </>
          )}
        </button>
      </form>
    </div>
  );
}

