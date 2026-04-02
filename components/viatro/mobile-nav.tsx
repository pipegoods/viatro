"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  PlusCircle,
  Receipt,
  LayoutDashboard,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/viatro/logo";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: CalendarDays, label: "Mis eventos", href: "/events" },
  { icon: Receipt, label: "Movimientos", href: "/movements" },
];

type MobileNavProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function MobileNav({ open, onOpenChange }: MobileNavProps) {
  const pathname = usePathname();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-64 p-0">
        <SheetTitle className="sr-only">Menú</SheetTitle>
        <div className="flex flex-col pt-6">
          <div className="flex items-center gap-2.5 px-6 pb-4">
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
          </div>
          <div className="px-4 pb-2">
            <Link
              href="/events/new"
              className="flex w-full items-center gap-2 rounded-xl border-2 border-dashed border-primary/40 px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-muted"
              onClick={() => onOpenChange(false)}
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
                      onClick={() => onOpenChange(false)}
                      aria-current={active ? "page" : undefined}
                    >
                      <item.icon className="size-[18px]" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  href="/billing"
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    pathname === "/billing" || pathname.startsWith("/billing/")
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                  onClick={() => onOpenChange(false)}
                  aria-current={
                    pathname === "/billing" || pathname.startsWith("/billing/")
                      ? "page"
                      : undefined
                  }
                >
                  Datos de facturación
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  );
}
