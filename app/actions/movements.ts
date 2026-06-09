"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import type { Prisma } from "@/prisma/generated/client/client";
import { z } from "zod";
import { parseLocalDate } from "@/lib/format";
import { ensureUser } from "@/lib/ensure-user";
import {
  canCreateMovementType,
  EVENT_CLOSED_GASTO_ERROR,
  EVENT_CLOSED_MUTATION_ERROR,
} from "@/lib/event-access";
import { uploadAttachmentToR2, deleteAttachmentFromR2 } from "@/lib/r2";
import { normalizeCufe } from "@/lib/dian";
import {
  createMovementSchema,
  type CreateMovementSubmittedValues,
  updateMovementSchema,
  type UpdateMovementSubmittedValues,
} from "@/features/movements/schema";

export type { CreateMovementSubmittedValues } from "@/features/movements/schema";

export type CreateMovementState = {
  success: boolean;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
  submittedValues?: CreateMovementSubmittedValues;
};

export async function createMovementAction(
  _prevState: CreateMovementState,
  formData: FormData
): Promise<CreateMovementState> {
  const { userId } = await auth();

  if (!userId) {
    return {
      success: false,
      formError: "No hay sesión activa",
    };
  }

  const getSubmittedValues = (): CreateMovementSubmittedValues => ({
    eventId: (formData.get("eventId") as string) ?? undefined,
    type: (formData.get("type") as string) ?? undefined,
    amount: (formData.get("amount") as string) ?? undefined,
    date: (formData.get("date") as string) ?? undefined,
    city: (formData.get("city") as string) ?? undefined,
    category: (formData.get("category") as string) ?? undefined,
    billingProfileId: (formData.get("billingProfileId") as string) ?? undefined,
    description: (formData.get("description") as string) ?? undefined,
    cufe: (formData.get("cufe") as string) ?? undefined,
    issuerNit: (formData.get("issuerNit") as string) ?? undefined,
    invoiceNumber: (formData.get("invoiceNumber") as string) ?? undefined,
  });

  const parsed = createMovementSchema.safeParse({
    eventId: formData.get("eventId"),
    type: formData.get("type"),
    amount: formData.get("amount"),
    date: formData.get("date"),
    city: formData.get("city"),
    category: formData.get("category"),
    billingProfileId: formData.get("billingProfileId"),
    description: formData.get("description"),
    cufe: formData.get("cufe"),
    issuerNit: formData.get("issuerNit"),
    invoiceNumber: formData.get("invoiceNumber"),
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

  let billingProfileId: string | null = null;
  if (data.billingProfileId && data.billingProfileId !== "") {
    const profile = await prisma.billingProfile.findFirst({
      where: { id: data.billingProfileId, userId },
      select: { id: true },
    });

    if (!profile) {
      return {
        success: false,
        formError: "El perfil de facturación seleccionado no existe.",
        submittedValues: getSubmittedValues(),
      };
    }

    billingProfileId = profile.id;
  }

  const event = await prisma.event.findFirst({
    where: { id: data.eventId, userId },
    select: { id: true, cities: true, status: true },
  });

  if (!event) {
    return {
      success: false,
      formError: "No se encontró el evento.",
      submittedValues: getSubmittedValues(),
    };
  }

  if (!canCreateMovementType(event.status, data.type)) {
    return {
      success: false,
      formError: EVENT_CLOSED_GASTO_ERROR,
      submittedValues: getSubmittedValues(),
    };
  }

  if (!event.cities.includes(data.city)) {
    return {
      success: false,
      fieldErrors: {
        city: ["La ciudad debe ser una de las ciudades del evento."],
      },
      formError: "La ciudad no pertenece al evento.",
      submittedValues: getSubmittedValues(),
    };
  }

  const movementDate = parseLocalDate(data.date);
  if (Number.isNaN(movementDate.getTime())) {
    return {
      success: false,
      formError: "La fecha no es válida.",
      submittedValues: getSubmittedValues(),
    };
  }

  // Factura DIAN: normalizar y evitar registrar dos veces la misma (por CUFE).
  const cufe = data.cufe ? normalizeCufe(data.cufe) : null;
  const issuerNit = data.issuerNit || null;
  const invoiceNumber = data.invoiceNumber || null;

  if (cufe) {
    const duplicate = await prisma.movement.findFirst({
      where: { cufe, event: { userId } },
      select: { event: { select: { name: true } } },
    });
    if (duplicate) {
      return {
        success: false,
        formError: `Esta factura ya está registrada en el evento "${duplicate.event.name}".`,
        submittedValues: getSubmittedValues(),
      };
    }
  }

  let attachmentUrl: string | null = null;
  const attachmentFile = formData.get("attachment") as File | null;
  if (attachmentFile && attachmentFile.size > 0) {
    const uploadResult = await uploadAttachmentToR2(attachmentFile);
    if (!uploadResult.ok) {
      return {
        success: false,
        formError: uploadResult.error,
        submittedValues: getSubmittedValues(),
      };
    }
    attachmentUrl = uploadResult.url;
  }

  try {
    await ensureUser(userId);

    await prisma.movement.create({
      data: {
        eventId: event.id,
        type: data.type,
        category: data.category,
        amount: data.amount,
        date: movementDate,
        city: data.city,
        description: data.description || null,
        billingProfileId,
        attachmentUrl,
        cufe,
        issuerNit,
        invoiceNumber,
      },
    });

    revalidatePath(`/events/${event.id}`);
    revalidatePath("/");
    revalidatePath("/movements");

    return {
      success: true,
    };
  } catch (error) {
    if (attachmentUrl) {
      await deleteAttachmentFromR2(attachmentUrl);
    }
    console.error("Error creating movement", {
      userId,
      eventId: event.id,
      message: error instanceof Error ? error.message : String(error),
    });
    return {
      success: false,
      formError: "No se pudo crear el movimiento. Intenta de nuevo.",
      submittedValues: getSubmittedValues(),
    };
  }
}

export type UpdateMovementState = {
  success: boolean;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
  submittedValues?: UpdateMovementSubmittedValues;
};

export async function updateMovementAction(
  _prevState: UpdateMovementState,
  formData: FormData
): Promise<UpdateMovementState> {
  const { userId } = await auth();

  if (!userId) {
    return {
      success: false,
      formError: "No hay sesión activa",
    };
  }

  const getSubmittedValues = (): UpdateMovementSubmittedValues => ({
    movementId: (formData.get("movementId") as string) ?? undefined,
    eventId: (formData.get("eventId") as string) ?? undefined,
    type: (formData.get("type") as string) ?? undefined,
    amount: (formData.get("amount") as string) ?? undefined,
    date: (formData.get("date") as string) ?? undefined,
    city: (formData.get("city") as string) ?? undefined,
    category: (formData.get("category") as string) ?? undefined,
    billingProfileId: (formData.get("billingProfileId") as string) ?? undefined,
    description: (formData.get("description") as string) ?? undefined,
    cufe: (formData.get("cufe") as string) ?? undefined,
    issuerNit: (formData.get("issuerNit") as string) ?? undefined,
    invoiceNumber: (formData.get("invoiceNumber") as string) ?? undefined,
  });

  const parsed = updateMovementSchema.safeParse({
    movementId: formData.get("movementId"),
    eventId: formData.get("eventId"),
    type: formData.get("type"),
    amount: formData.get("amount"),
    date: formData.get("date"),
    city: formData.get("city"),
    category: formData.get("category"),
    billingProfileId: formData.get("billingProfileId"),
    description: formData.get("description"),
    cufe: formData.get("cufe"),
    issuerNit: formData.get("issuerNit"),
    invoiceNumber: formData.get("invoiceNumber"),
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

  let billingProfileId: string | null = null;
  if (data.billingProfileId && data.billingProfileId !== "") {
    const profile = await prisma.billingProfile.findFirst({
      where: { id: data.billingProfileId, userId },
      select: { id: true },
    });

    if (!profile) {
      return {
        success: false,
        formError: "El perfil de facturación seleccionado no existe.",
        submittedValues: getSubmittedValues(),
      };
    }

    billingProfileId = profile.id;
  }

  const event = await prisma.event.findFirst({
    where: { id: data.eventId, userId },
    select: { id: true, cities: true, status: true },
  });

  if (!event) {
    return {
      success: false,
      formError: "No se encontró el evento.",
      submittedValues: getSubmittedValues(),
    };
  }

  if (event.status === "FINISHED") {
    return {
      success: false,
      formError: EVENT_CLOSED_MUTATION_ERROR,
      submittedValues: getSubmittedValues(),
    };
  }

  if (!canCreateMovementType(event.status, data.type)) {
    return {
      success: false,
      formError: EVENT_CLOSED_GASTO_ERROR,
      submittedValues: getSubmittedValues(),
    };
  }

  if (!event.cities.includes(data.city)) {
    return {
      success: false,
      fieldErrors: {
        city: ["La ciudad debe ser una de las ciudades del evento."],
      },
      formError: "La ciudad no pertenece al evento.",
      submittedValues: getSubmittedValues(),
    };
  }

  const movementDate = parseLocalDate(data.date);
  if (Number.isNaN(movementDate.getTime())) {
    return {
      success: false,
      formError: "La fecha no es válida.",
      submittedValues: getSubmittedValues(),
    };
  }

  const existing = await prisma.movement.findFirst({
    where: {
      id: data.movementId,
      eventId: event.id,
      event: { userId },
    },
    select: { attachmentUrl: true },
  });

  if (!existing) {
    return {
      success: false,
      formError: "No se encontró el movimiento.",
      submittedValues: getSubmittedValues(),
    };
  }

  const removeAttachment = formData.get("removeAttachment") === "true";

  let attachmentUrl: string | undefined;
  const attachmentFile = formData.get("attachment") as File | null;
  if (attachmentFile && attachmentFile.size > 0) {
    const uploadResult = await uploadAttachmentToR2(attachmentFile);
    if (!uploadResult.ok) {
      return {
        success: false,
        formError: uploadResult.error,
        submittedValues: getSubmittedValues(),
      };
    }
    attachmentUrl = uploadResult.url;
  }

  try {
    const dataToUpdate: Prisma.MovementUncheckedUpdateManyInput = {
      type: data.type,
      category: data.category,
      amount: data.amount,
      date: movementDate,
      city: data.city,
      description: data.description || null,
    };

    if (data.billingProfileId === "" || !data.billingProfileId) {
      dataToUpdate.billingProfileId = null;
    } else if (billingProfileId) {
      dataToUpdate.billingProfileId = billingProfileId;
    }

    // Factura DIAN: solo actualizamos si vienen valores; vacío = preservar.
    if (data.cufe) {
      dataToUpdate.cufe = normalizeCufe(data.cufe);
    }
    if (data.issuerNit) {
      dataToUpdate.issuerNit = data.issuerNit;
    }
    if (data.invoiceNumber) {
      dataToUpdate.invoiceNumber = data.invoiceNumber;
    }

    if (removeAttachment && existing.attachmentUrl) {
      await deleteAttachmentFromR2(existing.attachmentUrl);
      dataToUpdate.attachmentUrl = null;
    } else if (attachmentUrl) {
      if (existing.attachmentUrl) {
        await deleteAttachmentFromR2(existing.attachmentUrl);
      }
      dataToUpdate.attachmentUrl = attachmentUrl;
    }

    const result = await prisma.movement.updateMany({
      where: {
        id: data.movementId,
        eventId: event.id,
        event: { userId },
      },
      data: dataToUpdate,
    });

    if (result.count === 0) {
      return {
        success: false,
        formError: "No se encontró el movimiento.",
        submittedValues: getSubmittedValues(),
      };
    }

    revalidatePath(`/events/${data.eventId}`);
    revalidatePath("/");
    revalidatePath("/movements");

    return {
      success: true,
    };
  } catch (error) {
    if (attachmentUrl) {
      await deleteAttachmentFromR2(attachmentUrl);
    }
    console.error("Error updating movement", {
      userId,
      movementId: data.movementId,
      message: error instanceof Error ? error.message : String(error),
    });
    return {
      success: false,
      formError: "No se pudo actualizar el movimiento. Intenta de nuevo.",
      submittedValues: getSubmittedValues(),
    };
  }
}

type DeleteMovementState = {
  success: boolean;
  formError?: string;
};

export async function deleteMovementAction(
  movementId: string
): Promise<DeleteMovementState> {
  const { userId } = await auth();

  if (!userId) {
    return { success: false, formError: "No hay sesión activa" };
  }

  let eventId: string | undefined;

  try {
    const existing = await prisma.movement.findFirst({
      where: { id: movementId, event: { userId } },
      select: {
        attachmentUrl: true,
        eventId: true,
        event: { select: { status: true } },
      },
    });

    if (!existing) {
      return { success: false, formError: "No se encontró el movimiento." };
    }

    if (existing.event.status === "FINISHED") {
      return { success: false, formError: EVENT_CLOSED_MUTATION_ERROR };
    }

    eventId = existing.eventId;

    const result = await prisma.movement.deleteMany({
      where: { id: movementId, event: { userId } },
    });
    if (result.count === 0) {
      return { success: false, formError: "No se encontró el movimiento." };
    }

    if (existing.attachmentUrl) {
      await deleteAttachmentFromR2(existing.attachmentUrl);
    }
  } catch (error) {
    console.error("Error deleting movement", {
      userId,
      movementId,
      message: error instanceof Error ? error.message : String(error),
    });
    return {
      success: false,
      formError: "No se pudo eliminar el movimiento. Intenta de nuevo.",
    };
  }

  revalidatePath("/movements");
  revalidatePath("/");
  if (eventId) {
    revalidatePath(`/events/${eventId}`);
  }
  return { success: true };
}
