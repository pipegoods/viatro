import type { EventForDashboard } from "@/features/dashboard/types";
import type { EventForList } from "@/features/events/types";

export function getStatusLabel(
  status: EventForDashboard["status"] | EventForList["status"]
): string {
  switch (status) {
    case "PLANNING":
      return "Planeación";
    case "IN_PROGRESS":
      return "En curso";
    case "FINISHED":
      return "Finalizado";
    default:
      return "Evento";
  }
}
