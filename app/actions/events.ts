"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { parseLocalDate } from "@/lib/format";
import {
  createEventSchema,
  updateEventSchema,
  type CreateEventSubmittedValues,
  type UpdateEventSubmittedValues,
} from "@/features/events/schema";

export type {
  CreateEventSubmittedValues,
  UpdateEventSubmittedValues,
} from "@/features/events/schema";

export type CreateEventState = {
  success: boolean;
  eventId?: string;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
  submittedValues?: CreateEventSubmittedValues;
};

export async function createEventAction(
  prevState: CreateEventState,
  formData: FormData
): Promise<CreateEventState> {
  const { userId } = await auth();

  if (!userId) {
    return {
      success: false,
      formError: "No hay sesión activa",
    };
  }

  const getSubmittedValues = (): CreateEventSubmittedValues => ({
    name: (formData.get("name") as string) ?? undefined,
    description: (formData.get("description") as string) ?? undefined,
    cities: (formData.get("cities") as string) ?? undefined,
    startDate: (formData.get("startDate") as string) ?? undefined,
    endDate: (formData.get("endDate") as string) ?? undefined,
    viaticBudget: (formData.get("viaticBudget") as string) ?? undefined,
  });

  const parsed = createEventSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    cities: formData.get("cities"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    viaticBudget: formData.get("viaticBudget"),
  });

  if (!parsed.success) {
    const flattened = z.flattenError(parsed.error);
    return {
      success: false,
      fieldErrors: flattened.fieldErrors as Record<string, string[]>,
      formError: "Por favor corrige los campos marcados.",
      submittedValues: getSubmittedValues(),
    };
  }

  const data = parsed.data;

  const start = parseLocalDate(data.startDate);
  const end = parseLocalDate(data.endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return {
      success: false,
      formError: "Las fechas no son válidas.",
      submittedValues: getSubmittedValues(),
    };
  }

  if (end < start) {
    return {
      success: false,
      formError: "La fecha de fin no puede ser anterior a la de inicio.",
      submittedValues: getSubmittedValues(),
    };
  }

  const cities = data.cities
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

  try {
    await prisma.user.upsert({
      where: { id: userId },
      create: { id: userId },
      update: {},
    });

    const event = await prisma.event.create({
      data: {
        userId,
        name: data.name,
        description: data.description || null,
        cities,
        startDate: start,
        endDate: end,
        viaticBudget: data.viaticBudget,
        status: "PLANNING",
      },
    });

    revalidatePath("/");
    revalidatePath("/events");
    revalidatePath(`/events/${event.id}`);

    return {
      success: true,
      eventId: event.id,
    };
  } catch (error) {
    console.error("Error creating event", {
      userId,
      message: error instanceof Error ? error.message : String(error),
    });
    return {
      success: false,
      formError: "No se pudo crear el evento. Intenta de nuevo.",
      submittedValues: getSubmittedValues(),
    };
  }
}

export type UpdateEventState = {
  success: boolean;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
  submittedValues?: UpdateEventSubmittedValues;
};

export async function updateEventAction(
  prevState: UpdateEventState,
  formData: FormData
): Promise<UpdateEventState> {
  const { userId } = await auth();

  if (!userId) {
    return { success: false, formError: "No hay sesión activa" };
  }

  const getUpdateSubmittedValues = (): UpdateEventSubmittedValues => ({
    eventId: (formData.get("eventId") as string) ?? undefined,
    name: (formData.get("name") as string) ?? undefined,
    description: (formData.get("description") as string) ?? undefined,
    cities: (formData.get("cities") as string) ?? undefined,
    startDate: (formData.get("startDate") as string) ?? undefined,
    endDate: (formData.get("endDate") as string) ?? undefined,
    viaticBudget: (formData.get("viaticBudget") as string) ?? undefined,
    status: (formData.get("status") as string) ?? undefined,
  });

  const parsed = updateEventSchema.safeParse({
    eventId: formData.get("eventId"),
    name: formData.get("name"),
    description: formData.get("description"),
    cities: formData.get("cities"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    viaticBudget: formData.get("viaticBudget"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    const flattened = z.flattenError(parsed.error);
    return {
      success: false,
      fieldErrors: flattened.fieldErrors as Record<string, string[]>,
      formError: "Por favor corrige los campos marcados.",
      submittedValues: getUpdateSubmittedValues(),
    };
  }

  const data = parsed.data;
  const start = parseLocalDate(data.startDate);
  const end = parseLocalDate(data.endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return {
      success: false,
      formError: "Las fechas no son válidas.",
      submittedValues: getUpdateSubmittedValues(),
    };
  }
  if (end < start) {
    return {
      success: false,
      formError: "La fecha de fin no puede ser anterior a la de inicio.",
      submittedValues: getUpdateSubmittedValues(),
    };
  }

  const existing = await prisma.event.findFirst({
    where: { id: data.eventId, userId },
    select: { id: true, status: true },
  });

  if (!existing) {
    return {
      success: false,
      formError: "No se encontró el evento.",
      submittedValues: getUpdateSubmittedValues(),
    };
  }

  if (existing.status === "FINISHED") {
    return {
      success: false,
      formError: "No se puede modificar un evento finalizado.",
      submittedValues: getUpdateSubmittedValues(),
    };
  }

  const cities = data.cities
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

  try {
    const result = await prisma.event.updateMany({
      where: { id: data.eventId, userId },
      data: {
        name: data.name,
        description: data.description || null,
        cities,
        startDate: start,
        endDate: end,
        viaticBudget: data.viaticBudget,
        status: data.status,
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        formError: "No se pudo actualizar el evento.",
        submittedValues: getUpdateSubmittedValues(),
      };
    }
  } catch (error) {
    console.error("Error updating event", {
      userId,
      eventId: data.eventId,
      message: error instanceof Error ? error.message : String(error),
    });
    return {
      success: false,
      formError: "No se pudo actualizar el evento. Intenta de nuevo.",
      submittedValues: getUpdateSubmittedValues(),
    };
  }

  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath(`/events/${data.eventId}`);
  return { success: true };
}

type DeleteEventState = {
  success: boolean;
  formError?: string;
};

export async function deleteEventAction(
  eventId: string
): Promise<DeleteEventState> {
  const { userId } = await auth();

  if (!userId) {
    return { success: false, formError: "No hay sesión activa" };
  }

  try {
    const result = await prisma.event.deleteMany({
      where: { id: eventId, userId },
    });
    if (result.count === 0) {
      return { success: false, formError: "No se encontró el evento." };
    }
  } catch (error) {
    console.error("Error deleting event", {
      userId,
      eventId,
      message: error instanceof Error ? error.message : String(error),
    });
    return {
      success: false,
      formError: "No se pudo eliminar el evento. Intenta de nuevo.",
    };
  }

  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath(`/events/${eventId}`);
  return { success: true };
}
