import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { assertPharmacyPermission } from "@/lib/rbac";
import { z } from "zod";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(["PHARMACY_OWNER", "PHARMACY_STAFF", "ADMIN"]);
    const { id } = await context.params;
    await assertPharmacyPermission(user, id, "EDIT_INVENTORY");
    const parsed = z
      .object({
        name: z.string().min(2).optional(),
        description: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        pincode: z.string().optional(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        lowStockThreshold: z.number().int().min(0).optional(),
      })
      .safeParse(await parseJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid pharmacy update.", 422);
    const pharmacy = await prisma.pharmacy.update({ where: { id }, data: parsed.data });
    return ok({ pharmacy });
  } catch (e) {
    return handleRouteError(e);
  }
}
