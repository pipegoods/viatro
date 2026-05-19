import { prisma } from "@/lib/db";

/**
 * Garantiza que exista el registro User (Clerk ID) antes de mutaciones con FK a User.
 */
export async function ensureUser(userId: string): Promise<void> {
  await prisma.user.upsert({
    where: { id: userId },
    create: { id: userId },
    update: {},
  });
}
