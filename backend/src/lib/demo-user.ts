import { prisma } from "@/lib/prisma";

/** DEVELOPMENT ONLY. Replace with the authenticated user's stable ID before deployment. */
export async function getDemoUserId(): Promise<string> {
  const user = await prisma.user.upsert({
    where: { id: "demo-user" },
    update: {},
    create: { id: "demo-user" },
    select: { id: true },
  });
  return user.id;
}
