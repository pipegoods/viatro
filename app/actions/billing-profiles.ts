"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { ensureUser } from "@/lib/ensure-user";
import {
  createBillingProfileSchema,
  updateBillingProfileSchema,
  type CreateBillingProfileSubmittedValues,
  type UpdateBillingProfileSubmittedValues,
} from "@/features/billing/schema";

export type {
  CreateBillingProfileSubmittedValues,
  UpdateBillingProfileSubmittedValues,
} from "@/features/billing/schema";

export type CreateBillingProfileState = {
  success: boolean;
  profileId?: string;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
  submittedValues?: CreateBillingProfileSubmittedValues;
};

export async function createBillingProfileAction(
  _prevState: CreateBillingProfileState,
  formData: FormData
): Promise<CreateBillingProfileState> {
  const { userId } = await auth();

  if (!userId) {
    return { success: false, formError: "No hay sesión activa" };
  }

  const getSubmittedValues = (): CreateBillingProfileSubmittedValues => ({
    label: (formData.get("label") as string) ?? undefined,
    razonSocial: (formData.get("razonSocial") as string) ?? undefined,
    nit: (formData.get("nit") as string) ?? undefined,
    billingEmail: (formData.get("billingEmail") as string) ?? undefined,
  });

  const parsed = createBillingProfileSchema.safeParse({
    label: formData.get("label"),
    razonSocial: formData.get("razonSocial"),
    nit: formData.get("nit"),
    billingEmail: formData.get("billingEmail"),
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

  try {
    await ensureUser(userId);

    const profile = await prisma.billingProfile.create({
      data: {
        userId,
        label: data.label,
        razonSocial: data.razonSocial,
        nit: data.nit,
        billingEmail: data.billingEmail,
      },
    });

    revalidatePath("/billing");
    revalidatePath("/");

    return { success: true, profileId: profile.id };
  } catch (error) {
    const isUniqueViolation =
      error instanceof Error &&
      "code" in error &&
      (error as { code: string }).code === "P2002";

    console.error("Error creating billing profile", error);
    return {
      success: false,
      formError: isUniqueViolation
        ? "Ya tienes un perfil con ese NIT."
        : "No se pudo guardar el perfil de facturación. Intenta de nuevo.",
      submittedValues: getSubmittedValues(),
    };
  }
}

export type UpdateBillingProfileState = {
  success: boolean;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
  submittedValues?: UpdateBillingProfileSubmittedValues;
};

export async function updateBillingProfileAction(
  _prevState: UpdateBillingProfileState,
  formData: FormData
): Promise<UpdateBillingProfileState> {
  const { userId } = await auth();

  if (!userId) {
    return { success: false, formError: "No hay sesión activa" };
  }

  const getSubmittedValues = (): UpdateBillingProfileSubmittedValues => ({
    id: (formData.get("id") as string) ?? undefined,
    label: (formData.get("label") as string) ?? undefined,
    razonSocial: (formData.get("razonSocial") as string) ?? undefined,
    nit: (formData.get("nit") as string) ?? undefined,
    billingEmail: (formData.get("billingEmail") as string) ?? undefined,
  });

  const parsed = updateBillingProfileSchema.safeParse({
    id: formData.get("id"),
    label: formData.get("label"),
    razonSocial: formData.get("razonSocial"),
    nit: formData.get("nit"),
    billingEmail: formData.get("billingEmail"),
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

  try {
    const result = await prisma.billingProfile.updateMany({
      where: { id: data.id, userId },
      data: {
        label: data.label,
        razonSocial: data.razonSocial,
        nit: data.nit,
        billingEmail: data.billingEmail,
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        formError: "No se encontró el perfil.",
        submittedValues: getSubmittedValues(),
      };
    }
  } catch (error) {
    console.error("Error updating billing profile", error);
    return {
      success: false,
      formError: "No se pudo actualizar el perfil. Intenta de nuevo.",
      submittedValues: getSubmittedValues(),
    };
  }

  revalidatePath("/billing");
  revalidatePath("/");
  return { success: true };
}

type DeleteBillingProfileState = {
  success: boolean;
  formError?: string;
};

export async function deleteBillingProfileAction(
  id: string
): Promise<DeleteBillingProfileState> {
  const { userId } = await auth();

  if (!userId) {
    return { success: false, formError: "No hay sesión activa" };
  }

  try {
    const result = await prisma.billingProfile.deleteMany({
      where: { id, userId },
    });
    if (result.count === 0) {
      return { success: false, formError: "No se encontró el perfil." };
    }
  } catch (error) {
    console.error("Error deleting billing profile", error);
    return {
      success: false,
      formError: "No se pudo eliminar el perfil. Intenta de nuevo.",
    };
  }

  revalidatePath("/billing");
  revalidatePath("/");
  return { success: true };
}
