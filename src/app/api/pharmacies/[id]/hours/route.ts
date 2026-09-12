import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { assertPharmacyPermission } from "@/lib/rbac";
import { DEFAULT_HOURS } from "@/lib/hours";
import { z } from "zod";

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(["PHARMACY_OWNER", "PHARMACY_STAFF", "ADMIN"]);
    const { id } = await context.params;
    await assertPharmacyPermission(user, id, "EDIT_INVENTORY");
    const parsed = z
      .object({
        hours: z.array(
          z.object({
            weekday: z.number().int().min(0).max(6),
            openTime: z.string(),
            closeTime: z.string(),
            closed: z.boolean(),
          }),
        ),
      })
      .safeParse(await parseJson(request));
    const hours = parsed.success ? parsed.data.hours : DEFAULT_HOURS;
    await prisma.$transaction(
      hours.map((h) =>
        prisma.pharmacyOperatingHour.upsert({
          where: { pharmacyId_weekday: { pharmacyId: id, weekday: h.weekday } },
          update: h,
          create: { ...h, pharmacyId: id },
        }),
      ),
    );
    return ok({ saved: true });
  } catch (e) {
    return handleRouteError(e);
  }
}
