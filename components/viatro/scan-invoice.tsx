"use client";

import { useState } from "react";
import { Camera, X, ExternalLink, FileCheck2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  parseDianQr,
  type DianInvoiceData,
} from "@/features/movements/dian-qr";
import { CameraScanDialog } from "@/components/viatro/camera-scan-dialog";
import { formatCOP } from "@/lib/format";

type ScanInvoiceFieldProps = {
  value: DianInvoiceData | null;
  onChange: (data: DianInvoiceData | null) => void;
};

/**
 * Autocompleta un movimiento a partir del QR de una factura electrónica DIAN.
 * Acción principal: escanear con la cámara en vivo. Respaldo: pegar el texto
 * del QR (útil en desktop o si se niega el permiso de cámara).
 */
export function ScanInvoiceField({ value, onChange }: ScanInvoiceFieldProps) {
  const [cameraOpen, setCameraOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleDetect() {
    const parsed = parseDianQr(text);
    if (!parsed) {
      setError(
        "No reconocí una factura DIAN en ese texto. Revisa que sea el contenido del QR."
      );
      return;
    }
    onChange(parsed);
    setText("");
    setError(null);
    setPanelOpen(false);
  }

  if (value) {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-primary/30 bg-primary/5 p-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <FileCheck2 className="size-[18px]" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">
            Factura DIAN detectada
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {value.invoiceNumber ? `#${value.invoiceNumber}` : "Sin número"}
            {value.issuerNit ? ` · NIT ${value.issuerNit}` : ""}
            {value.amount != null ? ` · ${formatCOP(value.amount)}` : ""}
          </p>
          <a
            href={value.dianUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Ver en la DIAN
            <ExternalLink className="size-3" aria-hidden />
          </a>
        </div>
        <button
          type="button"
          onClick={() => onChange(null)}
          className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Quitar factura DIAN"
          title="Quitar factura DIAN"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {!panelOpen ? (
        <>
          <Button
            type="button"
            variant="outline"
            className="w-full justify-center gap-2"
            onClick={() => setCameraOpen(true)}
          >
            <Camera className="size-4" aria-hidden />
            Escanear factura con cámara
          </Button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setPanelOpen(true);
            }}
            className="self-center text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
          >
            o pegar el texto del QR
          </button>
        </>
      ) : (
        <div className="flex flex-col gap-2 rounded-xl border border-border bg-muted/30 p-3">
          <p className="text-xs text-muted-foreground">
            Pega el contenido del QR de la factura (lo que ves al escanearlo con
            el celular). Detectaremos el monto, la fecha y el CUFE.
          </p>
          <Textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError(null);
            }}
            rows={3}
            placeholder="Pega el texto del QR (NumFac, FecFac, ValTolFac o ValFacIm, CUFE, URL DIAN…)"
            autoFocus
          />
          {error && <p className="text-xs text-destructive">{error}</p>}
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              onClick={handleDetect}
              disabled={!text.trim()}
            >
              Detectar
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setPanelOpen(false);
                setText("");
                setError(null);
              }}
            >
              Cancelar
            </Button>
          </div>
        </div>
      )}

      <CameraScanDialog
        open={cameraOpen}
        onOpenChange={setCameraOpen}
        onDetected={(data) => {
          onChange(data);
          setCameraOpen(false);
        }}
      />
    </div>
  );
}
