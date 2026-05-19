"use client";

import { HelpCircle } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/viatro/logo";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { MainNav } from "@/components/viatro/main-nav";
import { HelpSheet } from "@/components/viatro/help-sheet";

type MobileNavProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function MobileNav({ open, onOpenChange }: MobileNavProps) {
  const [helpOpen, setHelpOpen] = useState(false);

  function closeMenu() {
    onOpenChange(false);
  }

  function openHelp() {
    closeMenu();
    setHelpOpen(true);
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="left" className="flex w-64 flex-col p-0">
          <SheetTitle className="sr-only">Menú</SheetTitle>
          <div className="flex items-center gap-2.5 px-6 pt-6 pb-2">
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

          <MainNav onNavigate={closeMenu} className="flex-1 overflow-y-auto" />

          <div className="border-t border-border px-3 py-4">
            <button
              type="button"
              onClick={openHelp}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <HelpCircle className="size-[18px] shrink-0" aria-hidden />
              Ayuda e instalar app
            </button>
          </div>
        </SheetContent>
      </Sheet>

      <HelpSheet open={helpOpen} onOpenChange={setHelpOpen} />
    </>
  );
}
