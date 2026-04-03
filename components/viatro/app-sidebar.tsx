"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Receipt,
  HelpCircle,
  PlusCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: CalendarDays, label: "Mis eventos", href: "/events" },
  { icon: Receipt, label: "Movimientos", href: "/movements" },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [helpOpen, setHelpOpen] = useState(false);

  const isOnBilling = pathname.startsWith("/billing");
  const isOnEvents = pathname === "/events" || pathname.startsWith("/events/");

  return (
    <>
      <aside
        className="hidden w-64 flex-col border-r border-border bg-card lg:flex"
        style={{ viewTransitionName: "app-sidebar" }}
      >
        <Link href="/" className="flex items-center gap-2.5 px-6 py-5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary">
            <Logo
              variant="mono"
              className="h-6 w-6 text-primary-foreground"
              aria-hidden="true"
            />
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground">
            Viatro
          </span>
        </Link>
        <div className="px-4 pb-2">
          <Link
            href="/events/new"
            className="flex w-full items-center gap-2 rounded-xl border-2 border-dashed border-primary/40 px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-muted"
          >
            <PlusCircle className="size-4" />
            Nuevo evento
          </Link>
        </div>
        <nav className="flex-1 px-3 py-4" aria-label="Navegación principal">
          <ul className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    <item.icon className="size-[18px]" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="border-t border-border px-3 py-4">
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <HelpCircle className="size-[18px]" />
            Ayuda
          </button>
        </div>
      </aside>

      <Sheet open={helpOpen} onOpenChange={setHelpOpen}>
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
                  <li>
                    · Entra a un evento y usa el botón “Agregar movimiento”.
                  </li>
                  <li>· Elige tipo, ciudad del evento, categoría y monto.</li>
                  <li>
                    · Adjunta el comprobante para tener todo en un solo lugar.
                  </li>
                </ul>
                {isOnEvents && (
                  <p className="mt-2 rounded-lg bg-muted px-2 py-1 text-xs text-muted-foreground">
                    Estás en eventos — abre un evento y busca la sección
                    "Movimientos".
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
                  <li>· Ve a “Datos de facturación” y crea un perfil.</li>
                  <li>
                    · Usa el botón “Vista rápida” para mostrar el NIT y correo
                    en pantalla.
                  </li>
                  <li>· Reutiliza el perfil al registrar movimientos.</li>
                </ul>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={isOnBilling ? "default" : "outline"}
                    onClick={() => {
                      router.push("/billing");
                    }}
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
                  <li>· Registra viáticos como movimientos del tipo Gasto.</li>
                  <li>
                    · Revisa el saldo de viáticos en el dashboard del evento.
                  </li>
                </ul>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={isOnEvents ? "default" : "outline"}
                    onClick={() => {
                      router.push("/billing");
                    }}
                  >
                    Ver mis eventos
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      router.push("/events/new");
                    }}
                  >
                    Nuevo evento
                  </Button>
                </div>
              </article>
            </section>

            <section className="mt-2 space-y-2 text-xs text-muted-foreground">
              <p>
                ¿Te gustaría ver algo más aquí? Escríbenos con tus ideas y casos
                reales.
              </p>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="px-0 text-xs text-primary hover:text-primary"
                onClick={() => {
                  router.push("/events");
                }}
              >
                Enviar feedback
              </Button>
            </section>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
