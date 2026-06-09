/**
 * Utilidades para facturación electrónica DIAN (Colombia).
 *
 * El CUFE (Código Único de Factura Electrónica) es un hash SHA-384 — 96
 * caracteres hexadecimales. El mismo formato aplica al CUDE (notas, documento
 * soporte). La consulta pública de la DIAN se hace con el CUFE como
 * `documentkey`, sin necesidad de iniciar sesión.
 */

const CUFE_REGEX = /^[0-9a-f]{96}$/i;

/** Normaliza un CUFE a minúsculas y sin espacios, para dedupe y comparación. */
export function normalizeCufe(cufe: string): string {
  return cufe.trim().toLowerCase();
}

/** ¿El texto tiene la forma de un CUFE/CUDE (96 hex)? */
export function isValidCufe(cufe: string): boolean {
  return CUFE_REGEX.test(cufe.trim());
}

/**
 * URL pública de consulta de la DIAN para un CUFE. Abrirla muestra la factura
 * validada (emisor, adquiriente, total) y permite descargar PDF/XML.
 */
export function dianInvoiceUrl(cufe: string): string {
  return `https://catalogo-vpfe.dian.gov.co/document/searchqr?documentkey=${normalizeCufe(
    cufe
  )}`;
}
