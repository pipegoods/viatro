import type { Metadata } from "next";
import Link from "next/link";
import { CreateEventForm } from "@/components/viatro/create-event-form";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { DirectionalTransition } from "@/components/viatro/directional-transition";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Nuevo evento — Viatro",
    description: "Crea un nuevo evento y define presupuesto de viáticos.",
  };
}

export default function NewEventPage() {
  return (
    <DirectionalTransition>
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="-ml-2 text-muted-foreground"
          >
            <Link href="/">
              <ChevronLeft className="size-4" />
              Volver al dashboard
            </Link>
          </Button>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h1 className="text-xl font-bold text-foreground">Nuevo evento</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Define nombre, fechas y presupuesto de viáticos.
          </p>
          <div className="mt-6">
            <CreateEventForm />
          </div>
        </div>
      </div>
    </DirectionalTransition>
  );
}
