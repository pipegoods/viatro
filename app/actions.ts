'use server';

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";

const createEventSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  description: z
    .string()
    .max(500, "La descripción es demasiado larga")
    .optional()
    .or(z.literal("")),
  cities: z
    .string()
    .min(1, "Debes ingresar al menos una ciudad"),
  startDate: z.string().min(1, "La fecha de inicio es obligatoria"),
  endDate: z.string().min(1, "La fecha de fin es obligatoria"),
  viaticBudget: z.preprocess(
    (value) => {
      if (typeof value !== "string") return value;
      return value.replace(/\./g, "").replace(/,/g, ".");
    },
    z
      .number()
      .nonnegative({
        message: "El presupuesto debe ser un número positivo",
      })
  ),
});

export type CreateEventState = {
  success: boolean;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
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

  const parsed = createEventSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    cities: formData.get("cities"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    viaticBudget: formData.get("viaticBudget"),
  });

  if (!parsed.success) {
    const flattened = parsed.error.flatten();
    return {
      success: false,
      fieldErrors: flattened.fieldErrors as Record<string, string[]>,
      formError: "Por favor corrige los campos marcados.",
    };
  }

  const data = parsed.data;

  const start = new Date(data.startDate);
  const end = new Date(data.endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return {
      success: false,
      formError: "Las fechas no son válidas.",
    };
  }

  if (end < start) {
    return {
      success: false,
      formError: "La fecha de fin no puede ser anterior a la de inicio.",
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

    await prisma.event.create({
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
  } catch (error) {
    console.error("Error creating event", error);
    return {
      success: false,
      formError: "No se pudo crear el evento. Intenta de nuevo.",
    };
  }

  revalidatePath("/");

  return {
    success: true,
  };
}

