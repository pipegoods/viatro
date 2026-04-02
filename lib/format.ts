/**
 * Utilidades de formato compartidas (fechas, moneda).
 * Locale: es-CO. Uso en features/events, features/dashboard, UI.
 */

/** Fecha para mostrar en UI (ej. "23 feb 2026") */
export function formatDate(date: Date): string {
  return date.toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Fecha en ISO para inputs type="date" (YYYY-MM-DD), en hora local (uso en formularios/UI) */
export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Fecha en ISO UTC para serializar fechas que vienen de la DB (date-only) */
export function formatDateISOUTC(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Parsea string YYYY-MM-DD a Date en hora local */
export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

/** Montos en COP (Brand Book: datos numéricos claros). Formato completo. */
export function formatCOP(value: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(value);
}

/** Montos en COP abreviados para tarjetas (ej. $5.0M). */
export function formatCompactCOP(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  return formatCOP(value);
}

/** Montos en COP con signo (+/-) para listados de movimientos. */
export function formatSignedCOP(
  value: number,
  type: "income" | "expense"
): string {
  const formatted = formatCOP(Math.abs(value));
  return type === "income" ? `+${formatted}` : `-${formatted}`;
}
