import { cache } from "react";
import { prisma } from "@/lib/db";
import { formatDate, formatDateISOUTC, parseLocalDate } from "@/lib/format";
import type {
  DashboardData,
  EventForDashboard,
  MovementForDashboard,
  SummaryData,
} from "@/features/dashboard/types";

export const getDashboardData = cache(async function getDashboardData(
  userId: string,
  eventId?: string | null
): Promise<DashboardData> {
  // Si no hay eventId, obtener el evento más reciente del usuario
  const where = eventId ? { id: eventId, userId } : { userId };
  const orderBy = eventId ? undefined : { createdAt: "desc" as const };

  const active = await prisma.event.findFirst({
    where,
    orderBy,
    include: {
      movements: {
        include: {
          billingProfile: { select: { label: true, billingEmail: true } },
        },
      },
    },
  });

  if (!active) {
    return {
      activeEvent: null,
      movements: [],
      summary: null,
    };
  }

  // Si se pidió un eventId específico pero no coincide, no hay datos
  if (eventId && active.id !== eventId) {
    return {
      activeEvent: null,
      movements: [],
      summary: null,
    };
  }

  const movements: MovementForDashboard[] = active.movements
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .map((m) => ({
      id: m.id,
      type: m.type === "INGRESO" ? "income" : "expense",
      category: m.category,
      description: m.description ?? "",
      amount: Number(m.amount),
      date: formatDate(m.date),
      dateISO: formatDateISOUTC(m.date),
      hasAttachment: Boolean(m.attachmentUrl),
      attachmentUrl: m.attachmentUrl,
      city: m.city,
      billingProfileId: m.billingProfileId,
      billingLabel: m.billingProfile?.label ?? null,
      billingEmail: m.billingProfile?.billingEmail ?? null,
      cufe: m.cufe,
      issuerNit: m.issuerNit,
      invoiceNumber: m.invoiceNumber,
    }));

  // Normalizamos fechas de evento como date-only (sin desfasar por zona horaria)
  const startISO = formatDateISOUTC(active.startDate);
  const endISO = formatDateISOUTC(active.endDate);

  const activeEvent: EventForDashboard = {
    id: active.id,
    name: active.name,
    description: active.description,
    status: active.status,
    startDate: formatDate(parseLocalDate(startISO)),
    endDate: formatDate(parseLocalDate(endISO)),
    startDateISO: startISO,
    endDateISO: endISO,
    cities: active.cities,
    viaticBudget: Number(active.viaticBudget),
  };

  const viaticBudget = Number(active.viaticBudget);

  const incomes = active.movements
    .filter((m) => m.type === "INGRESO")
    .reduce((sum, m) => sum + Number(m.amount), 0);

  const expenses = active.movements
    .filter((m) => m.type === "GASTO")
    .reduce((sum, m) => sum + Number(m.amount), 0);

  const viaticUsed = expenses;

  // Saldo de viáticos: presupuesto menos lo consumido (gastos)
  // Los ingresos NO afectan el saldo de viáticos
  const viaticRemaining = viaticBudget - viaticUsed;

  const balance = incomes - expenses;

  const summary: SummaryData = {
    viaticBudget,
    viaticUsed,
    viaticRemaining,
    incomes,
    balance,
    withinBudget: viaticUsed <= viaticBudget,
  };

  return {
    activeEvent,
    movements,
    summary,
  };
});
