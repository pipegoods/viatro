"use client";

import { Paperclip } from "lucide-react";
import { AttachmentPreview } from "@/components/viatro/attachment-preview";
import { cn } from "@/lib/utils";

type ReceiptPreviewCardProps = {
  attachmentUrl?: string | null;
  billingLabel?: string | null;
  billingEmail?: string | null;
  description?: string;
  date?: string;
  onExpand?: () => void;
  className?: string;
  emptyMessage?: string;
};

export function ReceiptPreviewCard({
  attachmentUrl,
  billingLabel,
  billingEmail,
  description,
  date,
  onExpand,
  className,
  emptyMessage = "No hay comprobante guardado para este movimiento.",
}: ReceiptPreviewCardProps) {
  const hasReceipt = Boolean(attachmentUrl);
  const receiptAlt = `Comprobante${description ? `: ${description}` : date ? ` del ${date}` : ""}`;

  return (
    <section
      className={cn("flex flex-col gap-4", className)}
      aria-label="Comprobante y facturación"
    >
      {(billingLabel || billingEmail) && (
        <div className="rounded-2xl border border-border bg-muted/20 p-4">
          <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Facturación electrónica
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Datos para pedir factura en caja (no es el archivo adjunto).
          </p>
          <div className="mt-3 rounded-xl border border-border/80 bg-card px-3 py-2.5 text-sm">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              Facturar a
            </p>
            {billingLabel && (
              <p className="mt-0.5 font-medium text-foreground">
                {billingLabel}
              </p>
            )}
            {billingEmail && (
              <p className="text-xs text-muted-foreground">{billingEmail}</p>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/20 p-4">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Paperclip className="size-4 text-primary" aria-hidden />
            Comprobante
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Prueba del gasto: factura, captura de Uber o Rappi, recibo de caja,
            etc. (imagen o PDF).
          </p>
        </div>

        {hasReceipt && attachmentUrl ? (
          <AttachmentPreview
            url={attachmentUrl}
            variant="card"
            onExpand={onExpand}
            alt={receiptAlt}
          />
        ) : (
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-card/60 px-4 py-5 text-sm text-muted-foreground">
            <Paperclip className="size-5 shrink-0 opacity-40" aria-hidden />
            <p>{emptyMessage}</p>
          </div>
        )}
      </div>
    </section>
  );
}
