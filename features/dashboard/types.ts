export type MovementForDashboard = {
  id: string;
  type: "expense" | "income" | "allowance";
  category: string;
  description: string;
  amount: number;
  date: string;
  hasAttachment: boolean;
  city?: string | null;
};

export type EventForDashboard = {
  id: string;
  name: string;
  description?: string | null;
  status: "PLANNING" | "IN_PROGRESS" | "FINISHED";
  startDate: string;
  endDate: string;
  startDateISO: string;
  endDateISO: string;
  cities: string[];
  viaticBudget: number;
};

export type SummaryData = {
  viaticBudget: number;
  viaticUsed: number;
  incomes: number;
  balance: number;
  withinBudget: boolean;
};

export type DashboardData = {
  activeEvent: EventForDashboard | null;
  movements: MovementForDashboard[];
  summary: SummaryData | null;
};

/** Resumen general para el panel de control (agregado de todos los eventos) */
export type OverviewData = {
  eventCount: number;
  totalBalance: number;
  totalViaticBudget: number;
  totalViaticUsed: number;
};

