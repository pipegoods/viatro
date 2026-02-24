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
  const events = await prisma.event.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      movements: {
        include: {
          billingProfile: true,
        },
      },
    },
  });

  const active = eventId
    ? (events.find((e) => e.id === eventId) ?? events[0])
    : events[0];

  if (!active) {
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

  // Saldo de viáticos: lo que me queda del anticipo + ajustes (ingresos) menos todo lo gastado
  const viaticRemaining = viaticBudget + incomes - expenses;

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
