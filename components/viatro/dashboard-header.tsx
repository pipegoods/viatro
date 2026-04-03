"use client";

import type React from "react";
import { useState, useRef, useEffect } from "react";
import { Menu, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";

export function DashboardHeader() {
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleKeydown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, []);

  function handleSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/events");
      return;
    }
    const params = new URLSearchParams({ q: trimmed });
    router.push(`/events?${params.toString()}`);
  }

  return (
    <>
      <header
        className="flex items-center justify-between border-b border-border bg-card px-4 py-3 lg:px-8"
        style={{ viewTransitionName: "app-header" }}
      >
        <div className="flex items-center gap-3">
          <button
            className="flex size-9 items-center justify-center rounded-xl text-muted-foreground lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menú"
            type="button"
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
          <form
            className="relative hidden sm:block"
            role="search"
            onSubmit={handleSubmit}
          >
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={searchRef}
              type="search"
              placeholder="Buscar eventos..."
              aria-label="Buscar eventos"
              className="h-9 rounded-xl border border-border bg-muted/50 pr-4 pl-9 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </form>
          <UserButton
            appearance={{
              elements: {
                avatarBox: "size-9 rounded-full ring-2 ring-border",
              },
            }}
          />
        </div>
      </header>
      <MobileNav open={mobileOpen} onOpenChange={setMobileOpen} />
    </>
  );
}
