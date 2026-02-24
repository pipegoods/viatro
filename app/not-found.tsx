import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/viatro/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4 py-12">
      <Logo variant="full" className="h-24 w-24 text-primary" aria-hidden />
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold text-foreground">
          Página no encontrada
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          La ruta que buscas no existe o fue movida.
        </p>
      </div>
      <Button asChild>
        <Link href="/">Volver al inicio</Link>
      </Button>
    </div>
  );
}
