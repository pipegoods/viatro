"use client";

import { useState, type ReactNode } from "react";
import { Pencil, ExternalLink } from "lucide-react";
import type { MovementForDashboard } from "@/features/dashboard/types";
import { dianInvoiceUrl } from "@/lib/dian";
import {
  CATEGORY_LABELS,
  MOVEMENT_CATEGORY_VALUES,
} from "@/features/movements/schema";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ReceiptPreviewCard } from "@/components/viatro/receipt-preview-card";
import { AttachmentLightbox } from "@/components/viatro/attachment-lightbox";
import { cn } from "@/lib/utils";

type MovementDetailSheetProps = {
  movement: MovementForDashboard | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: (movement: MovementForDashboard) => void;
};

function formatCOP(value: number, type: MovementForDashboard["type"]): string {
  const sign = type === "income" ? "+" : "-";
  return `${sign}$${new Intl.NumberFormat("es-CO", {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(Math.abs(value))}`;
}

function getCategoryLabel(category: string): string {
  if (
    MOVEMENT_CATEGORY_VALUES.includes(
      category as (typeof MOVEMENT_CATEGORY_VALUES)[number]
    )
  ) {
    return CATEGORY_LABELS[
      category as (typeof MOVEMENT_CATEGORY_VALUES)[number]
    ];
  }
  return category;
}

function DetailRow({
  label,
  value,
  className,
}: {
  label: string;
  value: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </span>
      <span className="text-sm text-foreground">{value}</span>
    </div>
  );
}

export function MovementDetailSheet({
  movement,
  open,
  onOpenChange,
  onEdit,
}: MovementDetailSheetProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (!movement) return null;

  const typeLabel = movement.type === "income" ? "Ingreso" : "Gasto";
  const hasReceipt = Boolean(movement.attachmentUrl);

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="flex flex-col sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="pr-8">
              {movement.description || "Movimiento"}
            </SheetTitle>
            <SheetDescription>
              {typeLabel} · {movement.date}
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-1 flex-col gap-5 overflow-y-auto py-2">
            <p
              className={cn(
                "font-mono text-2xl font-bold tabular-nums",
                movement.type === "income" ? "text-success" : "text-foreground"
              )}
            >
              {formatCOP(movement.amount, movement.type)}
            </p>

            <ReceiptPreviewCard
              attachmentUrl={movement.attachmentUrl}
              billingLabel={movement.billingLabel}
              billingEmail={movement.billingEmail}
              description={movement.description}
              date={movement.date}
              onExpand={hasReceipt ? () => setLightboxOpen(true) : undefined}
            />

            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Detalle del movimiento
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <DetailRow label="Tipo" value={typeLabel} />
                <DetailRow
                  label="Categoría"
                  value={getCategoryLabel(movement.category)}
                />
                <DetailRow label="Fecha" value={movement.date} />
                {movement.city && (
                  <DetailRow label="Ciudad" value={movement.city} />
                )}
              </div>
              {movement.description && (
                <DetailRow label="Notas" value={movement.description} />
              )}
            </div>

            {movement.cufe && (
              <div className="flex flex-col gap-3">
                <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Factura electrónica DIAN
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {movement.invoiceNumber && (
                    <DetailRow
                      label="N.º factura"
                      value={movement.invoiceNumber}
                    />
                  )}
                  {movement.issuerNit && (
                    <DetailRow label="NIT emisor" value={movement.issuerNit} />
                  )}
                </div>
              </div>
            )}
          </div>

          <SheetFooter className="gap-2 sm:flex-col">
            {hasReceipt && movement.attachmentUrl && (
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                onClick={() => setLightboxOpen(true)}
              >
                Ver comprobante en pantalla completa
              </Button>
            )}
            {movement.cufe && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                asChild
              >
                <a
                  href={dianInvoiceUrl(movement.cufe)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="size-4" />
                  Ver factura en la DIAN
                </a>
              </Button>
            )}
            {onEdit && (
              <Button
                type="button"
                className="w-full"
                onClick={() => {
                  onOpenChange(false);
                  onEdit(movement);
                }}
              >
                <Pencil className="size-4" />
                Editar movimiento
              </Button>
            )}
            {hasReceipt && movement.attachmentUrl && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                asChild
              >
                <a
                  href={movement.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Abrir comprobante
                </a>
              </Button>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <AttachmentLightbox
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        url={movement.attachmentUrl ?? null}
        title={movement.description || "Comprobante"}
      />
    </>
  );
}
