"use client";

import { useEffect, useActionState, useState } from "react";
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
  MOVEMENT_TYPE_FORM_OPTIONS,
  MOVEMENT_CATEGORY_FORM_OPTIONS,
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MovementBillingReceiptSection } from "@/components/viatro/movement-billing-receipt-section";
import { AttachmentPreview } from "@/components/viatro/attachment-preview";
import { AttachmentLightbox } from "@/components/viatro/attachment-lightbox";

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
  const [billingSheetOpen, setBillingSheetOpen] = useState(false);
  const [selectedBillingProfileId, setSelectedBillingProfileId] = useState("");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [removeAttachment, setRemoveAttachment] = useState(false);
  const [state, formAction, isPending] = useActionState(
    updateMovementAction,
    initialUpdateState
  );

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setSelectedBillingProfileId(movement.billingProfileId ?? "");
      setRemoveAttachment(false);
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
        document.querySelector<HTMLElement>("#edit-mov-type")?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const v = state.submittedValues as UpdateMovementSubmittedValues | undefined;

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="right" className="flex flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Editar movimiento</SheetTitle>
          <SheetDescription>
            Actualiza el movimiento, la facturación electrónica o el comprobante
            adjunto.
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
          <input
            type="hidden"
            name="cufe"
            value={v?.cufe ?? movement.cufe ?? ""}
          />
          <input
            type="hidden"
            name="issuerNit"
            value={v?.issuerNit ?? movement.issuerNit ?? ""}
          />
          <input
            type="hidden"
            name="invoiceNumber"
            value={v?.invoiceNumber ?? movement.invoiceNumber ?? ""}
          />

          <FormSelect
            id="edit-mov-type"
            name="type"
            label="Tipo"
            options={MOVEMENT_TYPE_FORM_OPTIONS}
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
            options={MOVEMENT_CATEGORY_FORM_OPTIONS}
            defaultValue={v?.category ?? movement.category}
            error={state.fieldErrors?.category?.join(", ")}
          />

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

          <MovementBillingReceiptSection
            billingProfiles={billingProfiles}
            billingProfileId={
              selectedBillingProfileId ||
              v?.billingProfileId ||
              movement.billingProfileId ||
              ""
            }
            billingSelectKey={`billing-edit-${billingProfiles.map((p) => p.id).join("-")}-${selectedBillingProfileId}`}
            onBillingProfileChange={setSelectedBillingProfileId}
            billingSheetOpen={billingSheetOpen}
            onBillingSheetOpenChange={setBillingSheetOpen}
          >
            {movement.attachmentUrl && !removeAttachment ? (
              <>
                <AttachmentPreview
                  url={movement.attachmentUrl}
                  variant="card"
                  onExpand={() => setLightboxOpen(true)}
                  alt={`Comprobante: ${movement.description || movement.date}`}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => setRemoveAttachment(true)}
                >
                  Quitar comprobante
                </Button>
              </>
            ) : movement.attachmentUrl && removeAttachment ? (
              <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
                <p>El comprobante se eliminará al guardar.</p>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="mt-1 h-auto p-0"
                  onClick={() => setRemoveAttachment(false)}
                >
                  Deshacer
                </Button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                No hay comprobante guardado para este movimiento.
              </p>
            )}
            <input
              type="hidden"
              name="removeAttachment"
              value={removeAttachment ? "true" : ""}
            />
            <FileUpload
              name="attachment"
              id="edit-mov-attachment"
              label={
                movement.attachmentUrl && !removeAttachment
                  ? "Reemplazar comprobante (opcional)"
                  : "Subir comprobante (opcional)"
              }
              emptyDragLabel="Arrastra imagen o PDF (factura, Uber, recibo…)"
              emptyHint="JPG, PNG o PDF · máx. 10 MB"
              maxSize={10 * 1024 * 1024}
              error={state.fieldErrors?.attachment?.join(", ")}
            />
          </MovementBillingReceiptSection>

          <AttachmentLightbox
            open={lightboxOpen}
            onOpenChange={setLightboxOpen}
            url={movement.attachmentUrl ?? null}
            title={movement.description || "Comprobante"}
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
