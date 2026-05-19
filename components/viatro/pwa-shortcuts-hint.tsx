import { Smartphone } from "lucide-react";

/** Texto contextual: atajos del manifest, sin duplicar enlaces del menú */
export function PwaShortcutsHint() {
  return (
    <div className="flex gap-3 rounded-xl border border-border bg-muted/40 p-3">
      <Smartphone className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      <div className="space-y-1 text-sm">
        <p className="font-medium text-foreground">
          App en tu pantalla de inicio
        </p>
        <p className="leading-relaxed text-muted-foreground">
          Tras instalar Viatro, mantén pulsado el icono para abrir atajos: nuevo
          evento, movimientos, facturación o panel.
        </p>
      </div>
    </div>
  );
}
