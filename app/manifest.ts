import type { MetadataRoute } from "next";

const PWA_ID = "/?source=pwa";

const PNG_SIZES = [72, 96, 128, 144, 152, 192, 384, 512] as const;

const shortcutIcon = {
  src: "/pwa/icon-96.png",
  sizes: "96x96",
  type: "image/png" as const,
};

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
      ...PNG_SIZES.map((size) => ({
        src: `/pwa/icon-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png" as const,
        purpose: "any" as const,
      })),
      {
        src: "/pwa/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Nuevo evento",
        short_name: "Evento",
        description: "Crear un evento nuevo",
        url: "/events/new",
        icons: [shortcutIcon],
      },
      {
        name: "Movimientos",
        short_name: "Movimientos",
        description: "Ver todos los movimientos",
        url: "/movements",
        icons: [shortcutIcon],
      },
      {
        name: "Facturación",
        short_name: "Facturar",
        description: "Perfiles de facturación electrónica",
        url: "/billing",
        icons: [shortcutIcon],
      },
      {
        name: "Panel",
        short_name: "Inicio",
        description: "Ir al panel de control",
        url: "/",
        icons: [shortcutIcon],
      },
    ],
  };
}
