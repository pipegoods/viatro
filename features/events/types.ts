export type EventListItem = {
  id: string;
  name: string;
  status: "PLANNING" | "IN_PROGRESS" | "FINISHED";
  startDate: string;
  endDate: string;
  cities: string[];
};

/** Evento con métricas para la lista "Mis eventos" (alineado a línea de diseño) */
export type EventForList = EventListItem & {
  balance: number;
  viaticBudget: number;
  viaticUsed: number;
  viaticPercent: number;
};

export type EventForEdit = {
  id: string;
  name: string;
  description: string | null;
  cities: string[];
  startDate: string; // ISO date for input
  endDate: string;
  viaticBudget: number;
  status: "PLANNING" | "IN_PROGRESS" | "FINISHED";
};
