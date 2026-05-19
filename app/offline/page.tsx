import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/viatro/logo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Sin conexión — Viatro",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4 py-12 text-center">
      <Logo variant="mono" className="h-16 w-16 text-primary" aria-hidden />
      <div className="max-w-sm space-y-2">
        <h1 className="text-xl font-bold text-foreground">Sin conexión</h1>
        <p className="text-sm text-muted-foreground">
          No hay internet. Cuando vuelvas a estar en línea, abre Viatro de
          nuevo.
        </p>
      </div>
      <Button asChild>
        <Link href="/">Reintentar</Link>
      </Button>
    </div>
  );
}
