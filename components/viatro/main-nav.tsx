"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { isNavItemActive, mainNavItems } from "@/components/viatro/nav-config";

type MainNavProps = {
  onNavigate?: () => void;
  className?: string;
};

export function MainNav({ onNavigate, className }: MainNavProps) {
  const pathname = usePathname();

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="px-4 pb-2">
        <Link
          href="/events/new"
          onClick={onNavigate}
          className="flex min-h-11 w-full items-center gap-2 rounded-xl border-2 border-dashed border-primary/40 px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-muted"
        >
          <PlusCircle className="size-4 shrink-0" aria-hidden />
          Nuevo evento
        </Link>
      </div>
      <nav className="flex-1 px-3 py-4" aria-label="Navegación principal">
        <ul className="flex flex-col gap-1">
          {mainNavItems.map((item) => {
            const active = isNavItemActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <item.icon className="size-[18px] shrink-0" aria-hidden />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
