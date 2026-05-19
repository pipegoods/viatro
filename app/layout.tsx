import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { PwaProvider } from "@/components/viatro/pwa-provider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-mono",
});

const noIndex =
  process.env.NEXT_PUBLIC_NOINDEX === "true" ||
  process.env.VERCEL_ENV === "preview";

export const viewport: Viewport = {
  themeColor: "#FF8A7A",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Viatro — Controla el caos de tus eventos",
  description:
    "Control operativo financiero en tiempo real para eventos. Viáticos, gastos e ingresos en un solo lugar.",
  applicationName: "Viatro",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Viatro",
  },
  formatDetection: {
    telephone: false,
  },
  ...(noIndex
    ? {
        robots: {
          index: false,
          follow: false,
          googleBot: { index: false, follow: false },
        },
      }
    : {}),
};

const installElementOriginTrial =
  process.env.NEXT_PUBLIC_INSTALL_ELEMENT_ORIGIN_TRIAL;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="es">
        <head>
          {installElementOriginTrial ? (
            <meta
              httpEquiv="origin-trial"
              content={installElementOriginTrial}
            />
          ) : null}
        </head>
        <body
          className={`${plusJakarta.variable} ${ibmPlexMono.variable} font-sans antialiased`}
        >
          <PwaProvider>{children}</PwaProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
