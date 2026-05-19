"use client";

import type { ReactNode } from "react";
import { Paperclip, PlusCircle, Receipt } from "lucide-react";
import type { BillingProfileForUI } from "@/features/billing/schema";
import { FormSelect } from "@/components/ui/form-select";
import { Button } from "@/components/ui/button";
import { CreateBillingProfileSheet } from "@/components/viatro/create-billing-profile-sheet";
import { cn } from "@/lib/utils";

type MovementBillingReceiptSectionProps = {
  billingProfiles: BillingProfileForUI[];
  billingProfileId?: string;
  billingSelectKey: string;
  onBillingProfileChange: (id: string) => void;
  billingSheetOpen: boolean;
  onBillingSheetOpenChange: (open: boolean) => void;
  children: ReactNode;
  className?: string;
};

export function MovementBillingReceiptSection({
  billingProfiles,
  billingProfileId,
  billingSelectKey,
  onBillingProfileChange,
  billingSheetOpen,
  onBillingSheetOpenChange,
  children,
  className,
}: MovementBillingReceiptSectionProps) {
  return (
    <section
      className={cn("flex flex-col gap-4", className)}
      aria-label="Facturación y comprobante"
    >
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/20 p-4">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Receipt className="size-4 text-primary" aria-hidden />
            Facturación electrónica
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Opcional. A nombre de quién pides la factura en caja (razón social,
            NIT y correo).
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <FormSelect
            key={billingSelectKey}
            id="mov-billing-profile"
            name="billingProfileId"
            label="Facturar a (opcional)"
            options={billingProfiles.map((p) => ({
              value: p.id,
              label: p.label,
            }))}
            defaultValue={billingProfileId ?? ""}
            placeholder={
              billingProfiles.length === 0
                ? "Sin perfil — agrega uno abajo"
                : "Selecciona un perfil"
            }
            allowEmpty
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            onClick={() => onBillingSheetOpenChange(true)}
          >
            <PlusCircle className="size-4" />
            {billingProfiles.length === 0
              ? "Agregar perfil de facturación"
              : "Nuevo perfil"}
          </Button>
        </div>

        <CreateBillingProfileSheet
          open={billingSheetOpen}
          onOpenChange={onBillingSheetOpenChange}
          onCreated={onBillingProfileChange}
        />
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/20 p-4">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Paperclip className="size-4 text-primary" aria-hidden />
            Comprobante
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Prueba del gasto: puede ser una factura, una captura de Uber o
            similar, un recibo, etc. (imagen o PDF).
          </p>
        </div>
        {children}
      </div>
    </section>
  );
}
