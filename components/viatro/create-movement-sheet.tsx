"use client";

import { useEffect, useActionState, useState } from "react";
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
import { MovementBillingReceiptSection } from "@/components/viatro/movement-billing-receipt-section";
import { ScanInvoiceField } from "@/components/viatro/scan-invoice";
import type { DianInvoiceData } from "@/features/movements/dian-qr";

type CreateMovementSheetProps = {
  event: EventForDashboard;
  billingProfiles: BillingProfileForUI[];
  /** Evento finalizado: solo permite registrar ingresos */
  incomeOnly?: boolean;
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
  incomeOnly = false,
  open,
  onOpenChange,
}: CreateMovementSheetProps) {
  const typeOptions = incomeOnly
    ? MOVEMENT_TYPE_FORM_OPTIONS.filter((o) => o.value === "INGRESO")
    : MOVEMENT_TYPE_FORM_OPTIONS;
  const [billingSheetOpen, setBillingSheetOpen] = useState(false);
  const [selectedBillingProfileId, setSelectedBillingProfileId] = useState("");
  const [dian, setDian] = useState<DianInvoiceData | null>(null);
  const [state, formAction, isPending] = useActionState(
    createMovementAction,
    initialCreateState
  );

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setSelectedBillingProfileId("");
      setDian(null);
    }
    onOpenChange(nextOpen);
  }

  useEffect(() => {
    if (state.success && open) {
      handleOpenChange(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only close on success
  }, [state.success, open]);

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
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="right" className="flex flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            {incomeOnly ? "Registrar ingreso" : "Nuevo movimiento"}
          </SheetTitle>
          <SheetDescription>
            {incomeOnly
              ? "El evento está cerrado. Solo puedes añadir ingresos nuevos."
              : "Registra un gasto o ingreso asociado al evento."}
          </SheetDescription>
        </SheetHeader>
        <form
          key={`${event.id}-${v ? "error" : "ok"}-${dian?.cufe ?? "none"}`}
          id="create-movement-form"
          action={formAction}
          className="flex flex-1 flex-col gap-6 overflow-y-auto"
        >
          <input type="hidden" name="eventId" value={event.id} />
          {dian && (
            <>
              <input type="hidden" name="cufe" value={dian.cufe} />
              <input
                type="hidden"
                name="issuerNit"
                value={dian.issuerNit ?? ""}
              />
              <input
                type="hidden"
                name="invoiceNumber"
                value={dian.invoiceNumber ?? ""}
              />
            </>
          )}

          {!incomeOnly && <ScanInvoiceField value={dian} onChange={setDian} />}

          <FormSelect
            id="mov-type"
            name="type"
            label="Tipo"
            options={typeOptions}
            defaultValue={v?.type ?? (incomeOnly ? "INGRESO" : "GASTO")}
            error={state.fieldErrors?.type?.join(", ")}
          />

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="mov-amount">Monto (COP)</Label>
            <MoneyInput
              id="mov-amount"
              name="amount"
              defaultValue={
                v?.amount ?? (dian?.amount != null ? String(dian.amount) : "")
              }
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
              defaultValue={v?.date ?? dian?.date ?? getDefaultDate(undefined)}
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

          <MovementBillingReceiptSection
            billingProfiles={billingProfiles}
            billingProfileId={
              selectedBillingProfileId || v?.billingProfileId || ""
            }
            billingSelectKey={`billing-${billingProfiles.map((p) => p.id).join("-")}-${selectedBillingProfileId}`}
            onBillingProfileChange={setSelectedBillingProfileId}
            billingSheetOpen={billingSheetOpen}
            onBillingSheetOpenChange={setBillingSheetOpen}
          >
            <FileUpload
              name="attachment"
              id="mov-attachment"
              label="Comprobante (opcional)"
              emptyDragLabel="Arrastra imagen o PDF (factura, Uber, recibo…)"
              emptyHint="JPG, PNG o PDF · máx. 10 MB"
              maxSize={10 * 1024 * 1024}
              error={state.fieldErrors?.attachment?.join(", ")}
            />
          </MovementBillingReceiptSection>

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
