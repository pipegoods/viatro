"use client";

import { useEffect, useActionState } from "react";
import type { EventForDashboard } from "@/features/dashboard/types";
import {
  updateEventAction,
  type UpdateEventState,
} from "@/app/actions/events";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { DateRangeField } from "@/components/ui/date-range-field";
import { CitiesField } from "@/components/viatro/cities-field";
import { MoneyInput } from "@/components/viatro/money-input";

type EditEventSheetProps = {
  event: EventForDashboard;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const initialUpdateState: UpdateEventState = {
  success: false,
};

const STATUS_OPTIONS: { value: EventForDashboard["status"]; label: string }[] = [
  { value: "PLANNING", label: "Planeación" },
  { value: "IN_PROGRESS", label: "En curso" },
  { value: "FINISHED", label: "Finalizado" },
];

export function EditEventSheet({
  event,
  open,
  onOpenChange,
}: EditEventSheetProps) {
  const [state, formAction, isPending] = useActionState(
    updateEventAction,
    initialUpdateState
  );

  useEffect(() => {
    if (state.success && open) {
      onOpenChange(false);
    }
  }, [state.success, open, onOpenChange]);

  const v = state.submittedValues;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Editar evento</SheetTitle>
          <SheetDescription>
            Modifica los datos del evento. Los cambios se guardarán al hacer clic
            en Guardar.
          </SheetDescription>
        </SheetHeader>
        <form
          key={v ? `error-${event.id}` : event.id}
          id="edit-event-form"
          action={formAction}
          className="flex flex-1 flex-col gap-6 overflow-y-auto"
        >
          <input type="hidden" name="eventId" value={event.id} />

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-name">Nombre del evento</Label>
                <Input
                  id="edit-name"
                  name="name"
                  defaultValue={v?.name ?? event.name}
                  required
                />
            {state.fieldErrors?.name && (
              <p className="text-xs text-destructive">
                {state.fieldErrors.name.join(", ")}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-description">Descripción (opcional)</Label>
            <Textarea
              id="edit-description"
              name="description"
              defaultValue={v?.description ?? event.description ?? ""}
              rows={2}
            />
          </div>

          <CitiesField
            name="cities"
            id="edit-cities"
            label="Ciudades"
            defaultValue={v?.cities ?? event.cities.join(", ")}
            required
            error={state.fieldErrors?.cities?.join(", ")}
          />

          <DateRangeField
            startName="startDate"
            endName="endDate"
            label="Fechas del evento"
            defaultStart={v?.startDate ?? event.startDateISO}
            defaultEnd={v?.endDate ?? event.endDateISO}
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
            <Label htmlFor="edit-viaticBudget">Presupuesto viáticos (COP)</Label>
            <MoneyInput
              id="edit-viaticBudget"
              name="viaticBudget"
              defaultValue={v?.viaticBudget ?? event.viaticBudget}
              placeholder="Ej. 5.000.000"
              required
              min={0}
              error={state.fieldErrors?.viaticBudget?.join(", ")}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-status">Estado</Label>
            <select
              id="edit-status"
              name="status"
              defaultValue={v?.status ?? event.status}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {state.formError && !state.success && (
            <p className="text-xs text-destructive">{state.formError}</p>
          )}

          <SheetFooter className="gap-2 sm:gap-0">
            <SheetClose asChild>
              <Button type="button" variant="outline">
                Cancelar
              </Button>
            </SheetClose>
            <Button type="submit" form="edit-event-form" disabled={isPending}>
              {isPending ? "Guardando…" : "Guardar cambios"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
