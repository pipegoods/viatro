import { z } from "zod";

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

const TYPE_OPTIONS = ["GASTO", "INGRESO"] as const;
const CATEGORY_OPTIONS = [
  "TRANSPORTE",
  "COMIDA",
  "HOSPEDAJE",
  "MATERIALES",
  "HONORARIOS",
  "OTROS",
] as const;

export const createMovementSchema = z.object({
  eventId: z.string().min(1, "Falta el evento"),
  type: z.enum(TYPE_OPTIONS, {
    message: "Selecciona un tipo de movimiento",
  }),
  amount: z.preprocess(
    preprocessMoney,
    z.number().positive("El monto debe ser mayor a cero")
  ),
  date: z.string().min(1, "La fecha es obligatoria"),
  city: z.string().min(1, "Selecciona una ciudad del evento"),
  category: z.enum(CATEGORY_OPTIONS, {
    message: "Selecciona una categoría",
  }),
  billingProfileId: z
    .string()
    .optional()
    .or(z.literal("")),
  description: z
    .string()
    .max(500, "La descripción es demasiado larga")
    .optional()
    .or(z.literal("")),
});

export type CreateMovementSubmittedValues = {
  eventId?: string;
  type?: string;
  amount?: string;
  date?: string;
  city?: string;
  category?: string;
  billingProfileId?: string;
  description?: string;
};

export const updateMovementSchema = createMovementSchema.extend({
  movementId: z.string().min(1, "Falta el movimiento"),
});

export type UpdateMovementSubmittedValues = CreateMovementSubmittedValues & {
  movementId?: string;
};

export const CATEGORY_LABELS: Record<
  (typeof CATEGORY_OPTIONS)[number],
  string
> = {
  TRANSPORTE: "Transporte",
  COMIDA: "Comida",
  HOSPEDAJE: "Hospedaje",
  MATERIALES: "Materiales",
  HONORARIOS: "Honorarios",
  OTROS: "Otros",
};

export const TYPE_LABELS: Record<(typeof TYPE_OPTIONS)[number], string> = {
  GASTO: "Gasto",
  INGRESO: "Ingreso",
};
