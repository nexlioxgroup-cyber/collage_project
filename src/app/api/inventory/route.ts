import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { assertPharmacyPermission, pharmaciesForUser } from "@/lib/rbac";
import { upsertInventory } from "@/modules/inventory/service";
import { inventorySchema } from "@/modules/validation";

export async function GET(request: Request) {
  try {
    const user = await requireUser(["PHARMACY_OWNER", "PHARMACY_STAFF", "ADMIN"]);
    const pharmacyId = new URL(request.url).searchParams.get("pharmacyId");
    const pharmacies = await pharmaciesForUser(user);
    const selected = pharmacyId ?? pharmacies[0]?.id;
    if (!selected) return fail("NO_PHARMACY", "No pharmacy assigned to this account.", 400);
    await assertPharmacyPermission(user, selected, "VIEW_INVENTORY");
    const q = new URL(request.url).searchParams.get("q") ?? "";
    const items = await prisma.pharmacyMedicine.findMany({
      where: {
        pharmacyId: selected,
        ...(q
          ? {
              medicine: {
                OR: [
                  { name: { contains: q, mode: "insensitive" } },
                  { genericName: { contains: q, mode: "insensitive" } },
                ],
              },
            }
          : {}),
      },
      include: { medicine: { include: { category: true } } },
      orderBy: { updatedAt: "desc" },
    });
    return ok({ pharmacyId: selected, items });
  } catch (e) {
    return handleRouteError(e);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(["PHARMACY_OWNER", "PHARMACY_STAFF", "ADMIN"]);
    const parsed = inventorySchema.safeParse(await parseJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid inventory data.", 422, parsed.error.flatten());
    await assertPharmacyPermission(user, parsed.data.pharmacyId, "EDIT_INVENTORY");
    const item = await upsertInventory({ ...parsed.data, userId: user.id });
    return ok({ item }, "Medicine saved", 201);
  } catch (e) {
    return handleRouteError(e);
  }
}
