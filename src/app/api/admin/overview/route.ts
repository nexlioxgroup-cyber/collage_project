import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireUser(["ADMIN"]);
    const [users, pharmacies, medicines, inventory, searches] = await Promise.all([
      prisma.user.count(),
      prisma.pharmacy.count(),
      prisma.medicine.count(),
      prisma.pharmacyMedicine.count(),
      prisma.searchHistory.count({
        where: { createdAt: { gte: new Date(Date.now() - 86400000) } },
      }),
    ]);
    const verified = await prisma.pharmacy.count({ where: { status: "VERIFIED" } });
    const pending = await prisma.pharmacy.count({ where: { status: "PENDING_VERIFICATION" } });
    return ok({
      metrics: {
        users,
        pharmacies,
        verifiedPharmacies: verified,
        pendingPharmacies: pending,
        medicines,
        inventoryItems: inventory,
        dailySearches: searches,
        dailyRequests: await prisma.medicineRequest.count({
          where: { createdAt: { gte: new Date(Date.now() - 86400000) } },
        }),
        orders: await prisma.order.count(),
      },
    });
  } catch (e) {
    return handleRouteError(e);
  }
}
