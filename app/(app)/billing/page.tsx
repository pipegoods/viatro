import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { BillingProfilesPage } from "@/components/viatro/billing-profiles-page";
import { DirectionalTransition } from "@/components/viatro/directional-transition";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Datos de facturación — Viatro",
    description:
      "Perfiles fiscales para facturas electrónicas: razón social, NIT y correo de facturación.",
  };
}

export default async function BillingPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const profiles = await prisma.billingProfile.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <DirectionalTransition>
      <BillingProfilesPage profiles={profiles} />
    </DirectionalTransition>
  );
}
