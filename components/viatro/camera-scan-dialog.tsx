"use client";

import { useEffect, useRef, useState } from "react";
import type QrScanner from "qr-scanner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  parseDianQr,
  type DianInvoiceData,
} from "@/features/movements/dian-qr";

type CameraScanDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDetected: (data: DianInvoiceData) => void;
};

/**
 * Escaneo en vivo del QR de una factura electrónica DIAN usando la cámara.
 * Usa `qr-scanner` (Nimiq), que funciona en iOS Safari donde el
 * `BarcodeDetector` nativo no está disponible.
 */
export function CameraScanDialog({
  open,
  onOpenChange,
  onDetected,
}: CameraScanDialogProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<QrScanner | null>(null);
  const handledRef = useRef(false);
  const onDetectedRef = useRef(onDetected);
  const [error, setError] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [starting, setStarting] = useState(true);

  useEffect(() => {
    onDetectedRef.current = onDetected;
  });

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    handledRef.current = false;
    setError(null);
    setHint(null);
    setStarting(true);

    (async () => {
      try {
        const QrScannerCtor = (await import("qr-scanner")).default;
        if (cancelled || !videoRef.current) return;

        if (!(await QrScannerCtor.hasCamera())) {
          if (!cancelled) {
            setError("No se detectó ninguna cámara en este dispositivo.");
            setStarting(false);
          }
          return;
        }

        const scanner = new QrScannerCtor(
          videoRef.current,
          (result) => {
            if (handledRef.current) return;
            const parsed = parseDianQr(result.data);
            if (!parsed) {
              setHint(
                "Ese código no parece una factura DIAN. Apunta al QR de la factura."
              );
              return;
            }
            handledRef.current = true;
            scanner.stop();
            onDetectedRef.current(parsed);
          },
          {
            preferredCamera: "environment",
            highlightScanRegion: true,
            highlightCodeOutline: true,
            maxScansPerSecond: 5,
            returnDetailedScanResult: true,
          }
        );
        scannerRef.current = scanner;
        await scanner.start();
        if (cancelled) {
          scanner.stop();
          scanner.destroy();
          scannerRef.current = null;
          return;
        }
        setStarting(false);
      } catch {
        if (!cancelled) {
          setError(
            "No pude acceder a la cámara. Revisa los permisos del navegador o usa la opción de pegar texto."
          );
          setStarting(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      const scanner = scannerRef.current;
      if (scanner) {
        scanner.stop();
        scanner.destroy();
        scannerRef.current = null;
      }
    };
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="gap-3">
        <SheetHeader className="p-0">
          <SheetTitle>Escanear factura</SheetTitle>
          <SheetDescription>
            Apunta la cámara al código QR de la factura electrónica.
          </SheetDescription>
        </SheetHeader>
        <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-black">
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            muted
            playsInline
          />
          {starting && !error && (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-white/80">
              Iniciando cámara…
            </div>
          )}
        </div>
        {hint && !error && (
          <p className="text-center text-xs text-muted-foreground">{hint}</p>
        )}
        {error && (
          <p className="text-center text-sm text-destructive">{error}</p>
        )}
      </SheetContent>
    </Sheet>
  );
}
