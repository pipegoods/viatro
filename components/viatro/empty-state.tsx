import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";

type EmptyStateCta = {
  label: string;
  href: string;
};

export type EmptyStateProps = {
  title?: string;
  description?: string;
  /** Si no se pasa, se muestra el CTA por defecto a crear evento */
  cta?: EmptyStateCta | null;
};

export function EmptyState({
  title = "Aún no tienes eventos",
  description = "Crea tu primer evento para llevar presupuesto, gastos e ingresos en un solo lugar.",
  cta = { label: "Crear mi primer evento", href: "/events/new" },
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-5 rounded-2xl border-2 border-dashed border-primary/30 bg-card px-8 py-14 text-center">
      <Logo variant="full" className="h-16 w-16" aria-hidden="true" />
      <div className="flex flex-col items-center gap-2">
        <h3 className="text-lg font-bold text-foreground">{title}</h3>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      {cta && (
        <Button asChild className="mt-1">
          <Link href={cta.href}>
            <PlusCircle className="size-4" />
            {cta.label}
          </Link>
        </Button>
      )}
    </div>
  );
}
