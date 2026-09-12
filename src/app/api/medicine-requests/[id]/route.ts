import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { assertPharmacyPermission } from "@/lib/rbac";
import { notify } from "@/lib/settings";
import { z } from "zod";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const parsed = z
      .object({
        status: z.enum(["ACCEPTED", "REJECTED", "CANCELLED", "FULFILLED"]),
        pharmacyNote: z.string().max(500).optional(),
      })
      .safeParse(await parseJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid status.", 422);
    const row = await prisma.medicineRequest.findUnique({ where: { id }, include: { medicine: true } });
    if (!row) return fail("NOT_FOUND", "Request not found", 404);

    if (parsed.data.status === "CANCELLED") {
      if (row.customerId !== user.id && user.role !== "ADMIN") return fail("FORBIDDEN", "Not allowed", 403);
    } else {
      await assertPharmacyPermission(user, row.pharmacyId, "MANAGE_REQUESTS");
    }

    const updated = await prisma.medicineRequest.update({
      where: { id },
      data: { status: parsed.data.status, pharmacyNote: parsed.data.pharmacyNote },
    });

    if (parsed.data.status === "ACCEPTED") {
      await notify(row.customerId, "REQUEST", "Medicine available", `${row.medicine.name} is available at the pharmacy.`);
      await prisma.order.create({
        data: {
          customerId: row.customerId,
          pharmacyId: row.pharmacyId,
          requestId: row.id,
          status: "CONFIRMED",
          fulfillmentType: "RESERVE",
          items: {
            create: {
              medicineId: row.medicineId,
              inventoryId: row.inventoryId,
              quantity: row.quantity,
              unitPricePaise: 0,
            },
          },
        },
      });
    }
    if (parsed.data.status === "REJECTED") {
      await notify(row.customerId, "REQUEST", "Request declined", `${row.medicine.name} could not be reserved.`);
    }
    return ok({ request: updated });
  } catch (e) {
    return handleRouteError(e);
  }
}
