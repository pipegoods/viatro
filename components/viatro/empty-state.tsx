import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-5 rounded-2xl border-2 border-dashed border-primary/30 bg-card px-8 py-14 text-center">
      <Logo variant="full" className="h-16 w-16" aria-hidden="true" />
      <div className="flex flex-col items-center gap-2">
        <h3 className="text-lg font-bold text-foreground">
          Aún no tienes eventos
        </h3>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          Crea tu primer evento para llevar presupuesto, gastos e ingresos en un
          solo lugar.
        </p>
      </div>
      <Button asChild className="mt-1">
        <Link href="/events/new">
          <PlusCircle className="size-4" />
          Crear mi primer evento
        </Link>
      </Button>
    </div>
  );
}
