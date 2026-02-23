"use client";

import { Bell, Menu, Search } from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { Logo } from "./logo";

export function DashboardHeader({
  onMenuToggle,
}: {
  onMenuToggle?: () => void;
}) {
  return (
    <header className="flex items-center justify-between border-b border-border bg-card px-4 py-3 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          className="flex size-9 items-center justify-center rounded-xl text-muted-foreground lg:hidden"
          onClick={onMenuToggle}
          aria-label="Abrir menú"
        >
          <Menu className="size-5" />
        </button>
        <div className="flex items-center gap-2.5 lg:hidden">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
            <Logo
              variant="mono"
              className="h-5 w-5 text-primary-foreground"
              aria-hidden="true"
            />
          </div>
          <span className="text-lg font-bold tracking-tight text-foreground">
            Viatro
          </span>
        </div>
        <div className="hidden lg:block">
          <h1 className="text-lg font-bold text-foreground">
            Dashboard del evento
          </h1>
          <p className="text-sm text-muted-foreground">
            Viáticos, gastos e ingresos en un solo lugar
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative hidden sm:block">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar..."
            className="h-9 rounded-xl border border-border bg-muted/50 pr-4 pl-9 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>
        <button
          className="relative flex size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted"
          aria-label="Notificaciones"
        >
          <Bell className="size-[18px]" />
          <span className="absolute top-2 right-2 size-2 rounded-full bg-accent" />
        </button>
        <UserButton
          afterSignOutUrl="/"
          appearance={{
            elements: {
              avatarBox: "size-9 rounded-full ring-2 ring-border",
            },
          }}
        />
      </div>
    </header>
  );
}
