import { cache } from "react";
import { prisma } from "@/lib/db";
import { formatDate, formatDateISOUTC } from "@/lib/format";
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
    include: { movements: true },
  });

  const active = eventId
    ? events.find((e) => e.id === eventId) ?? events[0]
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
      type:
        m.type === "INGRESO"
          ? "income"
          : m.type === "VIATICO"
            ? "allowance"
            : "expense",
      category: m.category,
      description: m.description ?? "",
      amount: Number(m.amount),
      date: formatDate(m.date),
      hasAttachment: Boolean(m.attachmentUrl),
      city: m.city,
    }));

  const activeEvent: EventForDashboard = {
    id: active.id,
    name: active.name,
    description: active.description,
    status: active.status,
    startDate: formatDate(active.startDate),
    endDate: formatDate(active.endDate),
    startDateISO: formatDateISOUTC(active.startDate),
    endDateISO: formatDateISOUTC(active.endDate),
    cities: active.cities,
    viaticBudget: Number(active.viaticBudget),
  };

  const viaticBudget = Number(active.viaticBudget);

  const viaticUsed = active.movements
    .filter((m) => m.type === "VIATICO")
    .reduce((sum, m) => sum + Number(m.amount), 0);

  const incomes = active.movements
    .filter((m) => m.type === "INGRESO")
    .reduce((sum, m) => sum + Number(m.amount), 0);

  const expenses = active.movements
    .filter((m) => m.type === "GASTO" || m.type === "VIATICO")
    .reduce((sum, m) => sum + Number(m.amount), 0);

  const balance = incomes - expenses;

  const summary: SummaryData = {
    viaticBudget,
    viaticUsed,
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

