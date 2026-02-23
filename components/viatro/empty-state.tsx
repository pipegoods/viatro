import { PlusCircle } from "lucide-react";
import { OctopusMascot } from "./octopus-mascot";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-5 rounded-2xl border-2 border-dashed border-primary/30 bg-card px-8 py-14 text-center">
      <OctopusMascot size={100} />
      <div className="flex flex-col items-center gap-2">
        <h3 className="text-lg font-bold text-foreground">
          Aún no tienes eventos
        </h3>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          Crea tu primer evento para llevar presupuesto, gastos e ingresos en un
          solo lugar.
        </p>
      </div>
      <button className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
        <PlusCircle className="size-4" />
        Crear mi primer evento
      </button>
    </div>
  );
}
