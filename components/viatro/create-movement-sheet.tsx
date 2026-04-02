"use client";

import { useEffect, useActionState } from "react";
import { formatDateISO } from "@/lib/format";
import type { EventForDashboard } from "@/features/dashboard/types";
import type { BillingProfileForUI } from "@/features/billing/schema";
import {
  createMovementAction,
  type CreateMovementState,
} from "@/app/actions/movements";
import {
  MOVEMENT_TYPE_FORM_OPTIONS,
  MOVEMENT_CATEGORY_FORM_OPTIONS,
  type CreateMovementSubmittedValues,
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
import { Alert, AlertDescription } from "@/components/ui/alert";

type CreateMovementSheetProps = {
  event: EventForDashboard;
  billingProfiles: BillingProfileForUI[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const initialCreateState: CreateMovementState = {
  success: false,
};

function getDefaultDate(v?: CreateMovementSubmittedValues): string {
  return v?.date ?? formatDateISO(new Date());
}

export function CreateMovementSheet({
  event,
  billingProfiles,
  open,
  onOpenChange,
}: CreateMovementSheetProps) {
  const [state, formAction, isPending] = useActionState(
    createMovementAction,
    initialCreateState
  );

  useEffect(() => {
    if (state.success && open) {
      onOpenChange(false);
    }
  }, [state.success, open, onOpenChange]);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        document.querySelector<HTMLElement>("#mov-type")?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const v = state.submittedValues;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Nuevo movimiento</SheetTitle>
          <SheetDescription>
            Registra un gasto, ingreso o viático asociado al evento.
          </SheetDescription>
        </SheetHeader>
        <form
          key={v ? `error-${event.id}` : event.id}
          id="create-movement-form"
          action={formAction}
          className="flex flex-1 flex-col gap-6 overflow-y-auto"
        >
          <input type="hidden" name="eventId" value={event.id} />

          <FormSelect
            id="mov-type"
            name="type"
            label="Tipo"
            options={MOVEMENT_TYPE_FORM_OPTIONS}
            defaultValue={v?.type ?? "GASTO"}
            error={state.fieldErrors?.type?.join(", ")}
          />

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="mov-amount">Monto (COP)</Label>
            <MoneyInput
              id="mov-amount"
              name="amount"
              defaultValue={v?.amount ?? ""}
              placeholder="Ej. 50.000"
              required
              min={1}
              error={state.fieldErrors?.amount?.join(", ")}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <DateField
              id="mov-date"
              name="date"
              label="Fecha"
              defaultValue={getDefaultDate(v)}
              required
              min={event.startDateISO}
              max={event.endDateISO}
              error={state.fieldErrors?.date?.join(", ")}
            />
          </div>

          <FormSelect
            id="mov-city"
            name="city"
            label="Ciudad"
            options={event.cities.map((c) => ({ value: c, label: c }))}
            defaultValue={v?.city ?? ""}
            placeholder="Selecciona una ciudad"
            required
            allowEmpty
            error={state.fieldErrors?.city?.join(", ")}
          />

          <FormSelect
            id="mov-category"
            name="category"
            label="Categoría"
            options={MOVEMENT_CATEGORY_FORM_OPTIONS}
            defaultValue={v?.category ?? "OTROS"}
            error={state.fieldErrors?.category?.join(", ")}
          />

          <FormSelect
            id="mov-billing-profile"
            name="billingProfileId"
            label="Datos de facturación (opcional)"
            options={billingProfiles.map((p) => ({
              value: p.id,
              label: p.label,
            }))}
            defaultValue={v?.billingProfileId ?? ""}
            placeholder={
              billingProfiles.length === 0
                ? "No tienes perfiles guardados"
                : "Sin datos de facturación"
            }
            allowEmpty
          />

          <p className="text-xs text-muted-foreground">
            Estos datos solo se usan para recordar a nombre de quién va la
            factura electrónica (razón social, NIT y correo).
          </p>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="mov-description">Descripción (opcional)</Label>
            <Textarea
              id="mov-description"
              name="description"
              defaultValue={v?.description ?? ""}
              rows={2}
              placeholder="Ej. Almuerzo con cliente"
            />
          </div>

          <FileUpload
            name="attachment"
            id="mov-attachment"
            label="Comprobante (opcional)"
            maxSize={10 * 1024 * 1024}
            error={state.fieldErrors?.attachment?.join(", ")}
          />

          {state.formError && !state.success && (
            <Alert variant="destructive">
              <AlertDescription>{state.formError}</AlertDescription>
            </Alert>
          )}

          <SheetFooter className="gap-2 sm:gap-0">
            <SheetClose asChild>
              <Button type="button" variant="outline">
                Cancelar
              </Button>
            </SheetClose>
            <Button
              type="submit"
              form="create-movement-form"
              disabled={isPending}
            >
              {isPending ? "Guardando…" : "Agregar movimiento"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
