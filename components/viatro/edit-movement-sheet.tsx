"use client";

import { useEffect, useActionState } from "react";
import type {
  EventForDashboard,
  MovementForDashboard,
} from "@/features/dashboard/types";
import type { BillingProfileForUI } from "@/features/billing/schema";
import {
  updateMovementAction,
  type UpdateMovementState,
} from "@/app/actions/movements";
import {
  TYPE_LABELS,
  CATEGORY_LABELS,
  type UpdateMovementSubmittedValues,
} from "@/features/movements/schema";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FormSelect } from "@/components/ui/form-select";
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
import { DateField } from "@/components/ui/date-field";
import { FileUpload } from "@/components/ui/file-upload";
import { MoneyInput } from "@/components/viatro/money-input";

type EditMovementSheetProps = {
  event: EventForDashboard;
  movement: MovementForDashboard;
  billingProfiles: BillingProfileForUI[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const initialUpdateState: UpdateMovementState = {
  success: false,
};

const TYPE_OPTIONS = [
  { value: "GASTO" as const, label: TYPE_LABELS.GASTO },
  { value: "INGRESO" as const, label: TYPE_LABELS.INGRESO },
];

const CATEGORY_OPTIONS = [
  { value: "TRANSPORTE" as const, label: CATEGORY_LABELS.TRANSPORTE },
  { value: "COMIDA" as const, label: CATEGORY_LABELS.COMIDA },
  { value: "HOSPEDAJE" as const, label: CATEGORY_LABELS.HOSPEDAJE },
  { value: "MATERIALES" as const, label: CATEGORY_LABELS.MATERIALES },
  { value: "HONORARIOS" as const, label: CATEGORY_LABELS.HONORARIOS },
  { value: "OTROS" as const, label: CATEGORY_LABELS.OTROS },
];

function mapMovementTypeToEnum(type: MovementForDashboard["type"]): string {
  return type === "income" ? "INGRESO" : "GASTO";
}

export function EditMovementSheet({
  event,
  movement,
  billingProfiles,
  open,
  onOpenChange,
}: EditMovementSheetProps) {
  const [state, formAction, isPending] = useActionState(
    updateMovementAction,
    initialUpdateState
  );

  useEffect(() => {
    if (state.success && open) {
      onOpenChange(false);
    }
  }, [state.success, open, onOpenChange]);

  const v = state.submittedValues as UpdateMovementSubmittedValues | undefined;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Editar movimiento</SheetTitle>
          <SheetDescription>
            Actualiza el tipo, monto, fecha, ciudad, categoría o comprobante del
            movimiento.
          </SheetDescription>
        </SheetHeader>
        <form
          key={v ? `error-${movement.id}` : movement.id}
          id="edit-movement-form"
          action={formAction}
          className="flex flex-1 flex-col gap-6 overflow-y-auto"
        >
          <input type="hidden" name="movementId" value={movement.id} />
          <input type="hidden" name="eventId" value={event.id} />

          <FormSelect
            id="edit-mov-type"
            name="type"
            label="Tipo"
            options={TYPE_OPTIONS}
            defaultValue={v?.type ?? mapMovementTypeToEnum(movement.type)}
            error={state.fieldErrors?.type?.join(", ")}
          />

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-mov-amount">Monto (COP)</Label>
            <MoneyInput
              id="edit-mov-amount"
              name="amount"
              defaultValue={v?.amount ?? movement.amount}
              placeholder="Ej. 50.000"
              required
              min={1}
              error={state.fieldErrors?.amount?.join(", ")}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <DateField
              id="edit-mov-date"
              name="date"
              label="Fecha"
              defaultValue={v?.date ?? movement.dateISO}
              required
              min={event.startDateISO}
              max={event.endDateISO}
              error={state.fieldErrors?.date?.join(", ")}
            />
          </div>

          <FormSelect
            id="edit-mov-city"
            name="city"
            label="Ciudad"
            options={event.cities.map((c) => ({ value: c, label: c }))}
            defaultValue={v?.city ?? movement.city ?? ""}
            placeholder="Selecciona una ciudad"
            required
            allowEmpty
            error={state.fieldErrors?.city?.join(", ")}
          />

          <FormSelect
            id="edit-mov-category"
            name="category"
            label="Categoría"
            options={CATEGORY_OPTIONS}
            defaultValue={v?.category ?? movement.category}
            error={state.fieldErrors?.category?.join(", ")}
          />

          <FormSelect
            id="edit-mov-billing-profile"
            name="billingProfileId"
            label="Datos de facturación (opcional)"
            options={billingProfiles.map((p) => ({
              value: p.id,
              label: p.label,
            }))}
            defaultValue={v?.billingProfileId ?? movement.billingProfileId ?? ""}
            placeholder={
              billingProfiles.length === 0
                ? "No tienes perfiles guardados"
                : "Sin datos de facturación"
            }
            allowEmpty
          />

          <p className="text-xs text-muted-foreground">
            Sirve para que recuerdes a qué razón social y correo llegará la
            factura electrónica de este movimiento.
          </p>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-mov-description">Descripción (opcional)</Label>
            <Textarea
              id="edit-mov-description"
              name="description"
              defaultValue={v?.description ?? movement.description}
              rows={2}
              placeholder="Ej. Almuerzo con cliente"
            />
          </div>

          {movement.attachmentUrl && (
            <p className="text-xs text-muted-foreground">
              Comprobante actual:{" "}
              <a
                href={movement.attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2"
              >
                Ver archivo
              </a>
            </p>
          )}

          <FileUpload
            name="attachment"
            id="edit-mov-attachment"
            label="Reemplazar comprobante (opcional)"
            maxSize={10 * 1024 * 1024}
            error={state.fieldErrors?.attachment?.join(", ")}
          />

          {state.formError && !state.success && (
            <p className="text-xs text-destructive">{state.formError}</p>
          )}

          <SheetFooter className="gap-2 sm:gap-0">
            <SheetClose asChild>
              <Button type="button" variant="outline">
                Cancelar
              </Button>
            </SheetClose>
            <Button
              type="submit"
              form="edit-movement-form"
              disabled={isPending}
            >
              {isPending ? "Guardando…" : "Guardar cambios"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

