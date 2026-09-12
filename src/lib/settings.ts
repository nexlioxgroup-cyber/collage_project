import { prisma } from "@/lib/prisma";
import { DEFAULT_FRESHNESS, type FreshnessConfig } from "@/lib/freshness";

export async function getFreshnessConfig(): Promise<FreshnessConfig> {
  const row = await prisma.systemSetting.findUnique({ where: { key: "freshness" } });
  if (!row || typeof row.value !== "object" || row.value === null) return DEFAULT_FRESHNESS;
  const value = row.value as Record<string, number>;
  return {
    freshHours: Number(value.freshHours) || DEFAULT_FRESHNESS.freshHours,
    warningHours: Number(value.warningHours) || DEFAULT_FRESHNESS.warningHours,
  };
}

export async function notify(userId: string, type: "REQUEST" | "ORDER" | "STOCK" | "VERIFICATION" | "PRICE" | "SYSTEM", title: string, body: string, data?: object) {
  return prisma.notification.create({
    data: { userId, type, title, body, data: data ?? undefined },
  });
}
