import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok } from "@/lib/http";
import { pharmaciesForUser } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await requireUser(["PHARMACY_OWNER", "PHARMACY_STAFF", "ADMIN"]);
    const pharmacies = await pharmaciesForUser(user);
    const pharmacy = pharmacies[0];
    if (!pharmacy) return fail("NO_PHARMACY", "No pharmacy found.", 400);
    const [total, inStock, low, out, pending] = await Promise.all([
      prisma.pharmacyMedicine.count({ where: { pharmacyId: pharmacy.id, disabled: false } }),
      prisma.pharmacyMedicine.count({ where: { pharmacyId: pharmacy.id, availability: "IN_STOCK", disabled: false } }),
      prisma.pharmacyMedicine.count({
        where: {
          pharmacyId: pharmacy.id,
          disabled: false,
          stockQuantity: { lte: pharmacy.lowStockThreshold },
          availability: { not: "OUT_OF_STOCK" },
        },
      }),
      prisma.pharmacyMedicine.count({ where: { pharmacyId: pharmacy.id, availability: "OUT_OF_STOCK" } }),
      prisma.medicineRequest.count({ where: { pharmacyId: pharmacy.id, status: "PENDING" } }),
    ]);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayRequests = await prisma.medicineRequest.count({
      where: { pharmacyId: pharmacy.id, createdAt: { gte: today } },
    });
    return ok({
      pharmacy,
      cards: { totalMedicines: total, inStock, lowStock: low, outOfStock: out, todayRequests, pendingRequests: pending },
    });
  } catch (e) {
    return handleRouteError(e);
  }
}
