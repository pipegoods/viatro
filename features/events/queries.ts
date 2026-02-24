import { cache } from "react";
import { prisma } from "@/lib/db";
import { formatDate, formatDateISOUTC, parseLocalDate } from "@/lib/format";
import type { EventForList, EventForEdit } from "@/features/events/types";

export const getEventsForUser = cache(async function getEventsForUser(
  userId: string
): Promise<EventForList[]> {
  const events = await prisma.event.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      status: true,
      startDate: true,
      endDate: true,
      cities: true,
      viaticBudget: true,
      movements: {
        select: { type: true, amount: true },
      },
    },
  });

  return events.map((e) => {
    const viaticBudget = Number(e.viaticBudget);
    const viaticUsed = e.movements
      .filter((m) => m.type === "GASTO")
      .reduce((sum, m) => sum + Number(m.amount), 0);
    const incomes = e.movements
      .filter((m) => m.type === "INGRESO")
      .reduce((sum, m) => sum + Number(m.amount), 0);
    const expenses = e.movements
      .filter((m) => m.type === "GASTO")
      .reduce((sum, m) => sum + Number(m.amount), 0);
    const balance = incomes - expenses;
    const viaticPercent =
      viaticBudget > 0 ? Math.round((viaticUsed / viaticBudget) * 100) : 0;

    return {
      id: e.id,
      name: e.name,
      status: e.status,
      startDate: formatDate(parseLocalDate(formatDateISOUTC(e.startDate))),
      endDate: formatDate(parseLocalDate(formatDateISOUTC(e.endDate))),
      cities: e.cities,
      balance,
      viaticBudget,
      viaticUsed,
      viaticPercent,
    };
  });
});

/** Para cargar un evento por id (ej. edición en ruta dedicada). Usado por EditEventSheet vía props por ahora. */
export async function getEventById(
  eventId: string,
  userId: string
): Promise<EventForEdit | null> {
  const event = await prisma.event.findFirst({
    where: { id: eventId, userId },
  });

  if (!event) return null;

  return {
    id: event.id,
    name: event.name,
    description: event.description,
    cities: event.cities,
    startDate: formatDateISOUTC(event.startDate),
    endDate: formatDateISOUTC(event.endDate),
    viaticBudget: Number(event.viaticBudget),
    status: event.status,
  };
}
