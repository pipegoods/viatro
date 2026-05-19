"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PlusCircle } from "lucide-react";
import type { CreateEventState } from "@/app/actions/events";
import { createEventAction } from "@/app/actions/events";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { DateRangeField } from "@/components/ui/date-range-field";
import { CitiesField } from "@/components/viatro/cities-field";
import { MoneyInput } from "@/components/viatro/money-input";
import { Alert, AlertDescription } from "@/components/ui/alert";

const initialState: CreateEventState = {
  success: false,
};

export function CreateEventForm() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    createEventAction,
    initialState
  );

  useEffect(() => {
    if (state.success && state.eventId) {
      router.push(`/events/${state.eventId}`);
    }
  }, [state.success, state.eventId, router]);

  if (state.success && state.eventId) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        Evento creado. Redirigiendo…
      </p>
    );
  }

  const v = state.submittedValues;

  return (
    <form
      key={v ? "with-values" : "initial"}
      className="flex flex-col gap-6"
      action={formAction}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">Nombre del evento</Label>
          <Input
            id="name"
            name="name"
            defaultValue={v?.name}
            placeholder="Ej. Conferencia Tech 2026"
            required
            aria-invalid={!!state.fieldErrors?.name}
            aria-describedby={
              state.fieldErrors?.name ? "name-error" : undefined
            }
          />
          {state.fieldErrors?.name && (
            <p
              id="name-error"
              role="alert"
              className="text-xs text-destructive"
            >
              {state.fieldErrors.name.join(", ")}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="description">Descripción (opcional)</Label>
          <Textarea
            id="description"
            name="description"
            defaultValue={v?.description}
            placeholder="Breve descripción del evento"
            rows={2}
          />
        </div>

        <CitiesField
          name="cities"
          id="cities"
          label="Ciudades"
          defaultValue={v?.cities}
          required
          error={state.fieldErrors?.cities?.join(", ")}
        />

        <DateRangeField
          startName="startDate"
          endName="endDate"
          label="Fechas del evento"
          defaultStart={v?.startDate}
          defaultEnd={v?.endDate}
          required
          placeholder="Selecciona fecha de inicio y fin"
          error={[
            state.fieldErrors?.startDate?.join(", "),
            state.fieldErrors?.endDate?.join(", "),
          ]
            .filter(Boolean)
            .join(" ")}
        />

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="viaticBudget">Presupuesto de viáticos (COP)</Label>
          <MoneyInput
            id="viaticBudget"
            name="viaticBudget"
            defaultValue={v?.viaticBudget}
            placeholder="Ej. 5.000.000"
            required
            min={0}
            error={state.fieldErrors?.viaticBudget?.join(", ")}
          />
        </div>
      </div>

      {state.formError && !state.success && (
        <Alert variant="destructive">
          <AlertDescription>{state.formError}</AlertDescription>
        </Alert>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            "Creando evento…"
          ) : (
            <>
              <PlusCircle className="size-4" />
              Crear evento
            </>
          )}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
