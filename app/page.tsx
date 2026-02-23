"use client";

import { useState } from "react";
import {
  CalendarDays,
  HelpCircle,
  LayoutDashboard,
  PlusCircle,
  Receipt,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AppSidebar } from "@/components/viatro/app-sidebar";
import { DashboardHeader } from "@/components/viatro/dashboard-header";
import { SummaryCards } from "@/components/viatro/summary-cards";
import { EventDetails } from "@/components/viatro/event-details";
import { MovementsList } from "@/components/viatro/movements-list";
import { NewEventCard } from "@/components/viatro/new-event-card";
import { OctopusMascot } from "@/components/viatro/octopus-mascot";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: CalendarDays, label: "Mis eventos", active: false },
  { icon: Receipt, label: "Movimientos", active: false },
  { icon: Settings, label: "Configuración", active: false },
];

export default function DashboardPage() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background">
      <AppSidebar />

      <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <SheetTitle className="sr-only">Menú</SheetTitle>
          <div className="flex flex-col pt-6">
            <div className="flex items-center gap-2.5 px-6 pb-4">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary">
                <OctopusMascot size={24} />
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
                      onClick={() => setMobileSidebarOpen(false)}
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
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex flex-1 flex-col overflow-hidden">
        <DashboardHeader onMenuToggle={() => setMobileSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-8">
            <div className="flex flex-col gap-6">
              <SummaryCards />
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <EventDetails />
                </div>
                <NewEventCard />
              </div>
              <MovementsList />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
