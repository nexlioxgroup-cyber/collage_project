import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { DEFAULT_FRESHNESS, type FreshnessConfig } from "@/lib/freshness";
import { z } from "zod";

export async function GET() {
  try {
    await requireUser(["ADMIN"]);
    const row = await prisma.systemSetting.findUnique({ where: { key: "freshness" } });
    const value = (row?.value ?? {}) as Partial<FreshnessConfig>;
    const freshness: FreshnessConfig = {
      freshHours: Number(value.freshHours) || DEFAULT_FRESHNESS.freshHours,
      warningHours: Number(value.warningHours) || DEFAULT_FRESHNESS.warningHours,
    };
    return ok({ freshness });
  } catch (e) {
    return handleRouteError(e);
  }
}

const settingsSchema = z.object({
  freshness: z.object({
    freshHours: z.number().int().min(1).max(720),
    warningHours: z.number().int().min(1).max(720),
  }),
});

export async function PUT(request: Request) {
  try {
    const admin = await requireUser(["ADMIN"]);
    const parsed = settingsSchema.safeParse(await parseJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid settings payload.", 422);
    const { freshHours, warningHours } = parsed.data.freshness;
    if (warningHours < freshHours) {
      return fail("VALIDATION_ERROR", "warningHours must be greater than or equal to freshHours.", 422);
    }
    const freshness = { freshHours, warningHours };
    await prisma.systemSetting.upsert({
      where: { key: "freshness" },
      update: { value: freshness },
      create: { key: "freshness", value: freshness },
    });
    await prisma.adminAction.create({
      data: {
        adminId: admin.id,
        action: "UPDATE_SETTINGS",
        entityType: "SYSTEM",
        entityId: "freshness",
        metadata: freshness,
      },
    });
    return ok({ freshness });
  } catch (e) {
    return handleRouteError(e);
  }
}