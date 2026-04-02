import { z } from "zod";

export const createBillingProfileSchema = z.object({
  label: z
    .string()
    .min(1, "El nombre es obligatorio")
    .max(80, "El nombre es demasiado largo"),
  razonSocial: z
    .string()
    .min(1, "La razón social es obligatoria")
    .max(120, "La razón social es demasiado larga"),
  nit: z
    .string()
    .min(3, "El NIT es obligatorio")
    .max(30, "El NIT es demasiado largo")
    .regex(
      /^[0-9.\-]+$/,
      "El NIT solo puede contener números, puntos y guiones"
    ),
  billingEmail: z
    .email({ message: "Correo de facturación no válido" })
    .min(1, "El correo de facturación es obligatorio"),
});

export type CreateBillingProfileSubmittedValues = {
  label?: string;
  razonSocial?: string;
  nit?: string;
  billingEmail?: string;
};

export const updateBillingProfileSchema = createBillingProfileSchema.extend({
  id: z.string().min(1, "Falta el perfil"),
});

export type UpdateBillingProfileSubmittedValues =
  CreateBillingProfileSubmittedValues & {
    id?: string;
  };

// Forma mínima que usamos en UI para selects y tarjetas
export type BillingProfileForUI = {
  id: string;
  label: string;
  razonSocial: string;
  nit: string;
  billingEmail: string;
};
