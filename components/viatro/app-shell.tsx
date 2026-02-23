"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  HelpCircle,
  LayoutDashboard,
  Receipt,
  Settings,
  PlusCircle,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { AppSidebar } from "@/components/viatro/app-sidebar";
import { DashboardHeader } from "@/components/viatro/dashboard-header";
import { Logo } from "@/components/viatro/logo";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

type AppShellProps = {
  children: React.ReactNode;
};

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: CalendarDays, label: "Mis eventos", href: "/events" },
  { icon: Receipt, label: "Movimientos", href: "/" },
  { icon: Settings, label: "Configuración", href: "/" },
];

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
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
                onClick={() => setMobileSidebarOpen(false)}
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
                        onClick={() => setMobileSidebarOpen(false)}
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
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
