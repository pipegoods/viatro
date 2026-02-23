"use client";

import {
  LayoutDashboard,
  CalendarDays,
  Receipt,
  Settings,
  HelpCircle,
  PlusCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: CalendarDays, label: "Mis eventos", active: false },
  { icon: Receipt, label: "Movimientos", active: false },
  { icon: Settings, label: "Configuración", active: false },
];

export function AppSidebar() {
  return (
    <aside className="hidden w-64 flex-col border-r border-border bg-card lg:flex">
      <div className="flex items-center gap-2.5 px-6 py-5">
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
        <button className="flex w-full items-center gap-2 rounded-xl border-2 border-dashed border-primary/40 px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-muted">
          <PlusCircle className="size-4" />
          Nuevo evento
        </button>
      </div>
      <nav className="flex-1 px-3 py-4" aria-label="Navegación principal">
        <ul className="flex flex-col gap-1">
          {navItems.map((item) => (
            <li key={item.label}>
              <button
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  item.active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
                aria-current={item.active ? "page" : undefined}
              >
                <item.icon className="size-[18px]" />
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-t border-border px-3 py-4">
        <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
          <HelpCircle className="size-[18px]" />
          Ayuda
        </button>
      </div>
    </aside>
  );
}
