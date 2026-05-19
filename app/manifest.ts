import type { MetadataRoute } from "next";

const PWA_ID = "/?source=pwa";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: PWA_ID,
    name: "Viatro — Gestión financiera de eventos",
    short_name: "Viatro",
    description: "Viáticos, gastos e ingresos de tus eventos en un solo lugar.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "es",
    dir: "ltr",
    background_color: "#FFF4F2",
    theme_color: "#FF8A7A",
    categories: ["finance", "productivity", "business"],
    icons: [
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa/maskable-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Nuevo evento",
        short_name: "Evento",
        description: "Crear un evento nuevo",
        url: "/events/new",
        icons: [{ src: "/pwa/shortcut-event.svg", sizes: "96x96" }],
      },
      {
        name: "Movimientos",
        short_name: "Movimientos",
        description: "Ver todos los movimientos",
        url: "/movements",
        icons: [{ src: "/pwa/shortcut-movements.svg", sizes: "96x96" }],
      },
      {
        name: "Facturación",
        short_name: "Facturar",
        description: "Perfiles de facturación electrónica",
        url: "/billing",
        icons: [{ src: "/pwa/shortcut-billing.svg", sizes: "96x96" }],
      },
      {
        name: "Panel",
        short_name: "Inicio",
        description: "Ir al panel de control",
        url: "/",
        icons: [{ src: "/pwa/shortcut-home.svg", sizes: "96x96" }],
      },
    ],
  };
}
