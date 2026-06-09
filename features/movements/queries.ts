import { cache } from "react";
import { prisma } from "@/lib/db";
import { formatDate, formatDateISOUTC } from "@/lib/format";

export type MovementForGlobalList = {
  id: string;
  type: "expense" | "income";
  category: string;
  description: string;
  amount: number;
  date: string;
  dateISO: string;
  hasAttachment: boolean;
  attachmentUrl: string | null;
  city: string;
  billingLabel: string | null;
  billingEmail: string | null;
  cufe: string | null;
  eventId: string;
  eventName: string;
};

export type MovementPagination = {
  take?: number;
  skip?: number;
};

export const getAllMovementsForUser = cache(
  async function getAllMovementsForUser(
    userId: string,
    pagination: MovementPagination = {}
  ): Promise<MovementForGlobalList[]> {
    const { take = 100, skip = 0 } = pagination;

    const movements = await prisma.movement.findMany({
      where: {
        event: { userId },
      },
      select: {
        id: true,
        type: true,
        category: true,
        amount: true,
        date: true,
        city: true,
        description: true,
        attachmentUrl: true,
        cufe: true,
        billingProfile: { select: { label: true, billingEmail: true } },
        event: { select: { id: true, name: true } },
      },
      orderBy: { date: "desc" },
      take,
      skip,
    });

    return movements.map((m) => ({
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
      billingLabel: m.billingProfile?.label ?? null,
      billingEmail: m.billingProfile?.billingEmail ?? null,
      cufe: m.cufe,
      eventId: m.event.id,
      eventName: m.event.name,
    }));
  }
);
