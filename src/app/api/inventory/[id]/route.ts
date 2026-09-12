import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { assertPharmacyPermission } from "@/lib/rbac";
import { rupeesToPaise } from "@/lib/money";
import { inventoryPatchSchema } from "@/modules/validation";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(["PHARMACY_OWNER", "PHARMACY_STAFF", "ADMIN"]);
    const { id } = await context.params;
    const item = await prisma.pharmacyMedicine.findUnique({ where: { id } });
    if (!item) return fail("NOT_FOUND", "Inventory item not found", 404);
    await assertPharmacyPermission(user, item.pharmacyId, "EDIT_INVENTORY");
    const parsed = inventoryPatchSchema.safeParse(await parseJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid inventory update.", 422);

    const pricePaise = parsed.data.price !== undefined ? rupeesToPaise(parsed.data.price) : item.pricePaise;
    const mrpPaise = parsed.data.mrp !== undefined ? rupeesToPaise(parsed.data.mrp) : item.mrpPaise;
    if (pricePaise > mrpPaise) return fail("INVALID_PRICE", "Price cannot exceed MRP.", 400);

    const updated = await prisma.pharmacyMedicine.update({
      where: { id },
      data: {
        pricePaise,
        mrpPaise,
        stockQuantity: parsed.data.stockQuantity ?? item.stockQuantity,
        availability: parsed.data.availability ?? item.availability,
        disabled: parsed.data.disabled ?? item.disabled,
      },
      include: { medicine: true },
    });
    if (pricePaise !== item.pricePaise) {
      await prisma.medicinePriceHistory.create({
        data: {
          pharmacyMedicineId: id,
          oldPricePaise: item.pricePaise,
          newPricePaise: pricePaise,
          changedById: user.id,
        },
      });
    }
    return ok({ item: updated });
  } catch (e) {
    return handleRouteError(e);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(["PHARMACY_OWNER", "PHARMACY_STAFF", "ADMIN"]);
    const { id } = await context.params;
    const item = await prisma.pharmacyMedicine.findUnique({ where: { id } });
    if (!item) return fail("NOT_FOUND", "Inventory item not found", 404);
    await assertPharmacyPermission(user, item.pharmacyId, "EDIT_INVENTORY");
    await prisma.pharmacyMedicine.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (e) {
    return handleRouteError(e);
  }
}
