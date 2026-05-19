"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { PwaInstallButton } from "@/components/viatro/pwa-install-button";
import { PwaShortcutsHint } from "@/components/viatro/pwa-shortcuts-hint";

type HelpSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function HelpSheet({ open, onOpenChange }: HelpSheetProps) {
  const pathname = usePathname();
  const router = useRouter();

  const isOnBilling = pathname.startsWith("/billing");
  const isOnEvents = pathname === "/events" || pathname.startsWith("/events/");

  function goTo(href: string) {
    onOpenChange(false);
    router.push(href);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>¿En qué necesitas ayuda?</SheetTitle>
          <SheetDescription>
            Guías rápidas para usar Viatro en el día a día.
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-1 pt-2 pb-4 text-sm">
          <section className="grid grid-cols-1 gap-3">
            <article className="rounded-2xl border border-border bg-card/60 p-4">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Registrar gastos e ingresos
              </p>
              <p className="mt-1 text-sm text-foreground">
                Aprende dónde crear movimientos y cómo se ve reflejado en el
                dashboard del evento.
              </p>
              <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                <li>· Entra a un evento y usa “Agregar movimiento”.</li>
                <li>· Elige tipo, ciudad del evento, categoría y monto.</li>
                <li>· Adjunta el comprobante para tener todo en un lugar.</li>
              </ul>
              {isOnEvents && (
                <p className="mt-2 rounded-lg bg-muted px-2 py-1 text-xs text-muted-foreground">
                  Estás en eventos — abre un evento y busca la sección
                  Movimientos.
                </p>
              )}
            </article>

            <article className="rounded-2xl border border-border bg-card/60 p-4">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Pedir factura en la tienda
              </p>
              <p className="mt-1 text-sm text-foreground">
                Guarda perfiles con razón social, NIT y correo para mostrarlos
                rápido en caja.
              </p>
              <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                <li>· Ve a Datos de facturación y crea un perfil.</li>
                <li>
                  · Usa Vista rápida para mostrar el NIT y correo en pantalla.
                </li>
                <li>· Reutiliza el perfil al registrar movimientos.</li>
              </ul>
              <div className="mt-3">
                <Button
                  type="button"
                  size="sm"
                  variant={isOnBilling ? "default" : "outline"}
                  onClick={() => goTo("/billing")}
                >
                  Abrir datos de facturación
                </Button>
              </div>
            </article>

            <article className="rounded-2xl border border-border bg-card/60 p-4">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Configurar viáticos de un evento
              </p>
              <p className="mt-1 text-sm text-foreground">
                Define un presupuesto de viáticos y haz seguimiento al saldo.
              </p>
              <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                <li>· Crea un evento con nombre, fechas y presupuesto.</li>
                <li>· Registra gastos como movimientos del tipo Gasto.</li>
                <li>
                  · Revisa el saldo de viáticos en el dashboard del evento.
                </li>
              </ul>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={isOnEvents ? "default" : "outline"}
                  onClick={() => goTo("/events")}
                >
                  Ver mis eventos
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => goTo("/events/new")}
                >
                  Nuevo evento
                </Button>
              </div>
            </article>
          </section>

          <section className="space-y-3 border-t border-border pt-4">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Instalar en el dispositivo
            </p>
            <PwaShortcutsHint />
            <PwaInstallButton className="w-full sm:max-w-xs" />
          </section>

          <section className="space-y-2 text-xs text-muted-foreground">
            <p>
              ¿Te gustaría ver algo más aquí? Escríbenos con tus ideas y casos
              reales.
            </p>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-auto px-0 text-xs text-primary hover:text-primary"
              onClick={() => goTo("/events")}
            >
              Enviar feedback
            </Button>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
