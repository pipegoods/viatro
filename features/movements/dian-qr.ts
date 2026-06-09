import { dianInvoiceUrl, isValidCufe, normalizeCufe } from "@/lib/dian";

/**
 * Datos extraídos del QR de una factura electrónica DIAN.
 *
 * El QR (Anexo Técnico DIAN) contiene campos etiquetados `Etiqueta: Valor`
 * más la URL pública de consulta. No todos los emisores incluyen todos los
 * campos, así que el parser es tolerante: el único campo obligatorio es el
 * CUFE (directo o derivado del `documentkey` de la URL).
 */
export type DianInvoiceData = {
  /** CUFE normalizado (minúsculas, 96 hex). */
  cufe: string;
  /** URL pública de consulta en la DIAN. */
  dianUrl: string;
  /** Total de la factura (ValTolFac) redondeado a pesos enteros, o null. */
  amount: number | null;
  /** Fecha de emisión (FecFac) en ISO YYYY-MM-DD, o null. */
  date: string | null;
  /** NIT del emisor (NitFac), o null. */
  issuerNit: string | null;
  /** Número de factura (NumFac), o null. */
  invoiceNumber: string | null;
  /** IVA (ValIva) redondeado a pesos enteros, o null. */
  iva: number | null;
};

/** Extrae el primer token (sin espacios) que sigue a alguna de las etiquetas. */
function readField(text: string, labels: string[]): string | null {
  for (const label of labels) {
    const re = new RegExp(`${label}\\s*:?\\s*(\\S+)`, "i");
    const match = text.match(re);
    if (match) return match[1];
  }
  return null;
}

/** Convierte un monto del QR ("21400.00") a pesos enteros. */
function parseAmount(value: string | null): number | null {
  if (!value) return null;
  // Los montos del QR DIAN usan punto decimal y no llevan separador de miles.
  const num = Number.parseFloat(value.replace(/,/g, "."));
  if (Number.isNaN(num)) return null;
  return Math.round(num);
}

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Parsea el contenido textual del QR de una factura DIAN.
 * Devuelve `null` si no se puede determinar un CUFE válido.
 */
export function parseDianQr(text: string): DianInvoiceData | null {
  if (!text || !text.trim()) return null;

  // CUFE: campo explícito, o derivado del documentkey de la URL.
  let cufeRaw = readField(text, ["CUFE", "CUDE", "CUDS"]);
  if (!cufeRaw || !isValidCufe(cufeRaw)) {
    const fromUrl = text.match(/documentkey=([0-9a-fA-F]{96})/i);
    cufeRaw = fromUrl ? fromUrl[1] : null;
  }
  if (!cufeRaw || !isValidCufe(cufeRaw)) return null;

  const cufe = normalizeCufe(cufeRaw);

  const dateRaw = readField(text, ["FecFac", "FecDoc", "FecNC"]);
  const date = dateRaw && ISO_DATE_REGEX.test(dateRaw) ? dateRaw : null;

  const issuerNit = readField(text, ["NitFac", "NitFE", "NitOFE", "NitEmisor"]);
  const invoiceNumber = readField(text, ["NumFac", "NroFac", "Folio"]);

  // ValTolFac/ValTotFac = total a pagar; preferimos ese sobre el subtotal.
  const amount = parseAmount(
    readField(text, ["ValTolFac", "ValTotFac", "ValTotal", "ValorTotal"])
  );
  const iva = parseAmount(readField(text, ["ValIva", "ValImp1"]));

  return {
    cufe,
    dianUrl: dianInvoiceUrl(cufe),
    amount,
    date,
    issuerNit,
    invoiceNumber,
    iva,
  };
}
