export type MovementForDashboard = {
  id: string;
  type: "expense" | "income";
  category: string;
  description: string;
  amount: number;
  date: string;
  /** Fecha en ISO YYYY-MM-DD, para formularios/edición */
  dateISO: string;
  hasAttachment: boolean;
  attachmentUrl?: string | null;
  city?: string | null;
  billingProfileId?: string | null;
  billingLabel?: string | null;
  billingEmail?: string | null;
  /** Factura electrónica DIAN (si el movimiento se registró escaneando el QR) */
  cufe?: string | null;
  issuerNit?: string | null;
  invoiceNumber?: string | null;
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
  /** Saldo de viáticos: presupuesto − consumido (puede ser negativo si se excede) */
  viaticRemaining: number;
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
