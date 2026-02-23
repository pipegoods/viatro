import { z } from "zod";

/** Preprocesa valores numéricos desde formData (string) a número para Zod */
function preprocessMoney(value: unknown): unknown {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "number" && !Number.isNaN(value)) return value;
  if (typeof value === "string") {
    const cleaned = value.replace(/\./g, "").replace(/,/g, ".");
    const num = parseFloat(cleaned);
    return Number.isNaN(num) ? undefined : num;
  }
  return value;
}

const moneySchema = z
  .number()
  .nonnegative("El presupuesto debe ser un número positivo");

export const createEventSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  description: z
    .string()
    .max(500, "La descripción es demasiado larga")
    .optional()
    .or(z.literal("")),
  cities: z.string().min(1, "Debes ingresar al menos una ciudad"),
  startDate: z.string().min(1, "La fecha de inicio es obligatoria"),
  endDate: z.string().min(1, "La fecha de fin es obligatoria"),
  viaticBudget: z.preprocess(preprocessMoney, moneySchema),
});

export type CreateEventSubmittedValues = {
  name?: string;
  description?: string;
  cities?: string;
  startDate?: string;
  endDate?: string;
  viaticBudget?: string;
};

export const updateEventSchema = z.object({
  eventId: z.string().min(1, "Falta el evento"),
  name: z.string().min(1, "El nombre es obligatorio"),
  description: z
    .string()
    .max(500, "La descripción es demasiado larga")
    .optional()
    .or(z.literal("")),
  cities: z.string().min(1, "Debes ingresar al menos una ciudad"),
  startDate: z.string().min(1, "La fecha de inicio es obligatoria"),
  endDate: z.string().min(1, "La fecha de fin es obligatoria"),
  viaticBudget: z.preprocess(preprocessMoney, moneySchema),
  status: z.enum(["PLANNING", "IN_PROGRESS", "FINISHED"], {
    message: "Estado no válido",
  }),
});

export type UpdateEventSubmittedValues = {
  eventId?: string;
  name?: string;
  description?: string;
  cities?: string;
  startDate?: string;
  endDate?: string;
  viaticBudget?: string;
  status?: string;
};
