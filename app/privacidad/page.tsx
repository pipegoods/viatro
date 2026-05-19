import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/viatro/logo";

export const metadata: Metadata = {
  title: "Política de privacidad — Viatro",
  description: "Cómo Viatro trata tus datos personales y financieros.",
};

export default function PrivacidadPage() {
  return (
    <div className="mx-auto min-h-screen max-w-2xl bg-background px-4 py-12">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <Logo variant="mono" className="size-6 text-primary" aria-hidden />
        Volver a Viatro
      </Link>
      <h1 className="text-2xl font-bold text-foreground">
        Política de privacidad
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Última actualización: mayo de 2026
      </p>
      <div className="prose prose-sm mt-8 max-w-none text-foreground">
        <section className="mb-6 space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>
            Viatro es una herramienta de gestión financiera de eventos para uso
            individual. Esta política describe qué datos recopilamos y cómo los
            usamos en el MVP.
          </p>
          <h2 className="text-base font-semibold text-foreground">
            Datos que tratamos
          </h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Datos de cuenta (identificador, correo y perfil) gestionados por
              Clerk para autenticación.
            </li>
            <li>
              Información de eventos y movimientos financieros que tú registras
              (montos, fechas, ciudades, categorías, descripciones).
            </li>
            <li>
              Perfiles de facturación electrónica (razón social, NIT, correo)
              que guardas voluntariamente.
            </li>
            <li>
              Comprobantes adjuntos (imágenes o PDF) almacenados en Cloudflare
              R2.
            </li>
          </ul>
          <h2 className="text-base font-semibold text-foreground">Finalidad</h2>
          <p>
            Usamos estos datos únicamente para prestarte el servicio: mostrar tu
            panel, calcular resúmenes, permitir exportar reportes y mantener tus
            registros seguros y aislados por usuario.
          </p>
          <h2 className="text-base font-semibold text-foreground">Terceros</h2>
          <p>
            Utilizamos proveedores de infraestructura (hosting, base de datos,
            almacenamiento de archivos y autenticación). No vendemos tus datos.
          </p>
          <h2 className="text-base font-semibold text-foreground">
            Tus derechos
          </h2>
          <p>
            Puedes solicitar acceso, corrección o eliminación de tu información
            contactándonos por los canales oficiales de soporte de Viatro.
          </p>
          <p className="text-xs">
            Este documento es informativo para la beta del MVP y puede
            actualizarse antes del lanzamiento público.
          </p>
        </section>
      </div>
    </div>
  );
}
