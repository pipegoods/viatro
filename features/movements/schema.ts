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

/** FormData devuelve `null` cuando un campo no está en el formulario. */
function preprocessOptionalFormString(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value);
}

export const MOVEMENT_TYPE_VALUES = ["GASTO", "INGRESO"] as const;
export const MOVEMENT_CATEGORY_VALUES = [
  "TRANSPORTE",
  "ESTACIONAMIENTO",
  "HOSPEDAJE",
  "COMIDA",
  "ENTRETENIMIENTO",
  "COMUNICACIONES",
  "INSCRIPCION",
  "LAVANDERIA",
  "PROPINAS",
  "MATERIALES",
  "HONORARIOS",
  "OTROS",
] as const;

export const CATEGORY_LABELS: Record<
  (typeof MOVEMENT_CATEGORY_VALUES)[number],
  string
> = {
  TRANSPORTE: "Transporte",
  ESTACIONAMIENTO: "Estacionamiento",
  HOSPEDAJE: "Hospedaje",
  COMIDA: "Comida",
  ENTRETENIMIENTO: "Entretenimiento",
  COMUNICACIONES: "Comunicaciones",
  INSCRIPCION: "Inscripción",
  LAVANDERIA: "Lavandería",
  PROPINAS: "Propinas",
  MATERIALES: "Materiales",
  HONORARIOS: "Honorarios",
  OTROS: "Otros",
};

export const TYPE_LABELS: Record<
  (typeof MOVEMENT_TYPE_VALUES)[number],
  string
> = {
  GASTO: "Gasto",
  INGRESO: "Ingreso",
};

export const MOVEMENT_TYPE_FORM_OPTIONS = [
  { value: "GASTO" as const, label: TYPE_LABELS.GASTO },
  { value: "INGRESO" as const, label: TYPE_LABELS.INGRESO },
];

export const MOVEMENT_CATEGORY_FORM_OPTIONS = MOVEMENT_CATEGORY_VALUES.map(
  (value) => ({
    value,
    label: CATEGORY_LABELS[value],
  })
);

export const createMovementSchema = z.object({
  eventId: z.string().min(1, "Falta el evento"),
  type: z.enum(MOVEMENT_TYPE_VALUES, {
    message: "Selecciona un tipo de movimiento",
  }),
  amount: z.preprocess(
    preprocessMoney,
    z.number().positive("El monto debe ser mayor a cero")
  ),
  date: z.string().min(1, "La fecha es obligatoria"),
  city: z.string().min(1, "Selecciona una ciudad del evento"),
  category: z.enum(MOVEMENT_CATEGORY_VALUES, {
    message: "Selecciona una categoría",
  }),
  billingProfileId: z.preprocess(
    preprocessOptionalFormString,
    z.string()
  ),
  description: z.preprocess(
    preprocessOptionalFormString,
    z.string().max(500, "La descripción es demasiado larga")
  ),
  // Factura electrónica DIAN (autocompletada al escanear el QR del CUFE)
  cufe: z.preprocess(
    preprocessOptionalFormString,
    z.union([
      z.literal(""),
      z.string().regex(/^[0-9a-fA-F]{96}$/, "CUFE inválido"),
    ])
  ),
  issuerNit: z.preprocess(
    preprocessOptionalFormString,
    z.string().max(30)
  ),
  invoiceNumber: z.preprocess(
    preprocessOptionalFormString,
    z.string().max(40)
  ),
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
  cufe?: string;
  issuerNit?: string;
  invoiceNumber?: string;
};

export const updateMovementSchema = createMovementSchema.extend({
  movementId: z.string().min(1, "Falta el movimiento"),
});

export type UpdateMovementSubmittedValues = CreateMovementSubmittedValues & {
  movementId?: string;
};
