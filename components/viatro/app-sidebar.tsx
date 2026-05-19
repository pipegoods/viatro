"use client";

import Link from "next/link";
import { HelpCircle } from "lucide-react";
import { useState } from "react";
import { Logo } from "./logo";
import { MainNav } from "@/components/viatro/main-nav";
import { HelpSheet } from "@/components/viatro/help-sheet";

export function AppSidebar() {
  const [helpOpen, setHelpOpen] = useState(false);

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

        <MainNav className="flex-1" />

        <div className="border-t border-border px-3 py-4">
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <HelpCircle className="size-[18px] shrink-0" aria-hidden />
            Ayuda e instalar app
          </button>
        </div>
      </aside>

      <HelpSheet open={helpOpen} onOpenChange={setHelpOpen} />
    </>
  );
}
