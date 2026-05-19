import type { EventForDashboard } from "@/features/dashboard/types";

export type EventStatus = EventForDashboard["status"];

export function isEventClosed(status: EventStatus): boolean {
  return status === "FINISHED";
}

export const EVENT_CLOSED_BANNER_TITLE = "Evento cerrado";

export const EVENT_CLOSED_BANNER_DESCRIPTION =
  "Este evento está finalizado. Puedes consultar movimientos y descargar el reporte. Solo puedes registrar ingresos nuevos; no se permiten gastos ni editar movimientos existentes.";

export const EVENT_CLOSED_GASTO_ERROR =
  "El evento está finalizado. Solo puedes registrar ingresos, no gastos.";

export const EVENT_CLOSED_MUTATION_ERROR =
  "El evento está finalizado. No se pueden modificar ni eliminar movimientos.";

export function canCreateMovementType(
  status: EventStatus,
  type: "GASTO" | "INGRESO"
): boolean {
  if (!isEventClosed(status)) return true;
  return type === "INGRESO";
}
