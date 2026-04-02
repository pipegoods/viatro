import { cache } from "react";
import { prisma } from "@/lib/db";
import { formatDate, formatDateISOUTC } from "@/lib/format";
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
    let viaticUsed = 0;
    let incomes = 0;

    for (const m of e.movements) {
      const amount = Number(m.amount);
      if (m.type === "GASTO") {
        viaticUsed += amount;
      } else if (m.type === "INGRESO") {
        incomes += amount;
      }
    }

    const expenses = viaticUsed;
    const balance = incomes - expenses;
    const viaticPercent =
      viaticBudget > 0 ? Math.round((viaticUsed / viaticBudget) * 100) : 0;

    return {
      id: e.id,
      name: e.name,
      status: e.status,
      startDate: formatDate(e.startDate),
      endDate: formatDate(e.endDate),
      cities: e.cities,
      balance,
      viaticBudget,
      viaticUsed,
      viaticPercent,
    };
  });
});

export const getEventById = cache(async function getEventById(
  eventId: string,
  userId: string
): Promise<EventForEdit | null> {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!event || event.userId !== userId) return null;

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
});
