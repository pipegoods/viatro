import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/viatro/logo";

export const metadata: Metadata = {
  title: "Términos de uso — Viatro",
  description: "Condiciones de uso del servicio Viatro.",
};

export default function TerminosPage() {
  return (
    <div className="mx-auto min-h-screen max-w-2xl bg-background px-4 py-12">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <Logo variant="mono" className="size-6 text-primary" aria-hidden />
        Volver a Viatro
      </Link>
      <h1 className="text-2xl font-bold text-foreground">Términos de uso</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Última actualización: mayo de 2026
      </p>
      <div className="prose prose-sm mt-8 max-w-none text-foreground">
        <section className="mb-6 space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>
            Al usar Viatro aceptas estas condiciones. El servicio se ofrece en
            fase beta para gestión individual de finanzas de eventos.
          </p>
          <h2 className="text-base font-semibold text-foreground">
            Uso del servicio
          </h2>
          <p>
            Eres responsable de la exactitud de los datos que registras. Viatro
            no sustituye asesoría contable, fiscal ni legal. Los cálculos y
            reportes son orientativos según la información que ingresas.
          </p>
          <h2 className="text-base font-semibold text-foreground">Cuenta</h2>
          <p>
            Mantén seguras tus credenciales de acceso. Cada usuario solo puede
            ver y gestionar su propia información.
          </p>
          <h2 className="text-base font-semibold text-foreground">
            Disponibilidad
          </h2>
          <p>
            Podemos modificar o interrumpir funciones durante la beta. Te
            recomendamos exportar reportes periódicamente como respaldo.
          </p>
          <h2 className="text-base font-semibold text-foreground">
            Limitación de responsabilidad
          </h2>
          <p>
            Viatro se proporciona &quot;tal cual&quot;, sin garantías
            implícitas. No somos responsables por decisiones tomadas con base en
            los resúmenes mostrados en la aplicación.
          </p>
          <p className="text-xs">
            Para consultas sobre estos términos, contacta al equipo de Viatro
            por los canales oficiales de soporte.
          </p>
        </section>
      </div>
    </div>
  );
}
