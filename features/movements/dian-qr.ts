import { dianInvoiceUrl, isValidCufe, normalizeCufe } from "@/lib/dian";

/**
 * Datos extraídos del QR de una factura electrónica DIAN.
 *
 * El QR (Anexo Técnico DIAN) varía según el software de facturación:
 * - Separador `Etiqueta: Valor` (con o sin espacios, a veces multilínea).
 * - Separador `Etiqueta= Valor` en una sola línea (formato legacy).
 * - Fecha `FecFac` como `YYYY-MM-DD` o compacta `YYYYMMDDHHmmss`.
 * - Total en `ValTolFac` o, en formatos antiguos, `ValFacIm`.
 *
 * No todos los emisores incluyen todos los campos; el único obligatorio es el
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

/** Unifica saltos de línea para que el regex funcione en QRs multilínea. */
function normalizeQrText(text: string): string {
  return text.replace(/\r\n/g, "\n").replace(/\n/g, " ").replace(/\s+/g, " ").trim();
}

/** Extrae el primer token (sin espacios) que sigue a alguna de las etiquetas. */
function readField(text: string, labels: string[]): string | null {
  const normalized = normalizeQrText(text);
  for (const label of labels) {
    const re = new RegExp(`${label}\\s*[:=]\\s*(\\S+)`, "i");
    const match = normalized.match(re);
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

/** Convierte FecFac del QR a ISO YYYY-MM-DD. */
function parseFecFac(raw: string | null): string | null {
  if (!raw) return null;
  if (ISO_DATE_REGEX.test(raw)) return raw;
  const compact = raw.match(/^(\d{4})(\d{2})(\d{2})/);
  if (compact) return `${compact[1]}-${compact[2]}-${compact[3]}`;
  return null;
}

/**
 * Parsea el contenido textual del QR de una factura DIAN.
 * Devuelve `null` si no se puede determinar un CUFE válido.
 */
export function parseDianQr(text: string): DianInvoiceData | null {
  if (!text || !text.trim()) return null;

  const normalized = normalizeQrText(text);

  // CUFE: campo explícito, o derivado del documentkey de la URL.
  let cufeRaw = readField(normalized, ["CUFE", "CUDE", "CUDS"]);
  if (!cufeRaw || !isValidCufe(cufeRaw)) {
    const fromUrl = normalized.match(/documentkey=([0-9a-fA-F]{96})/i);
    cufeRaw = fromUrl ? fromUrl[1] : null;
  }
  if (!cufeRaw || !isValidCufe(cufeRaw)) return null;

  const cufe = normalizeCufe(cufeRaw);

  const date = parseFecFac(
    readField(normalized, ["FecFac", "FecDoc", "FecNC"])
  );

  const issuerNit = readField(normalized, [
    "NitFac",
    "NitFE",
    "NitOFE",
    "NitEmisor",
  ]);
  const invoiceNumber = readField(normalized, ["NumFac", "NroFac", "Folio"]);

  // ValTolFac/ValFacIm = total a pagar (con impuestos); no usar ValFac (subtotal).
  const amount = parseAmount(
    readField(normalized, [
      "ValTolFac",
      "ValTotFac",
      "ValFacIm",
      "ValTotal",
      "ValorTotal",
    ])
  );
  const iva = parseAmount(readField(normalized, ["ValIva", "ValImp1"]));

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
