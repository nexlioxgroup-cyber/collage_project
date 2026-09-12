import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await requireUser(["CUSTOMER", "ADMIN"]);
    const [pharmacies, medicines] = await Promise.all([
      prisma.favoritePharmacy.findMany({ where: { userId: user.id }, include: { pharmacy: true } }),
      prisma.favoriteMedicine.findMany({ where: { userId: user.id }, include: { medicine: true } }),
    ]);
    return ok({ pharmacies, medicines });
  } catch (e) {
    return handleRouteError(e);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(["CUSTOMER", "ADMIN"]);
    const body = (await parseJson<{ pharmacyId?: string; medicineId?: string }>(request)) ?? {};
    if (body.pharmacyId) {
      const row = await prisma.favoritePharmacy.upsert({
        where: { userId_pharmacyId: { userId: user.id, pharmacyId: body.pharmacyId } },
        update: {},
        create: { userId: user.id, pharmacyId: body.pharmacyId },
      });
      return ok({ favorite: row });
    }
    if (body.medicineId) {
      const row = await prisma.favoriteMedicine.upsert({
        where: { userId_medicineId: { userId: user.id, medicineId: body.medicineId } },
        update: {},
        create: { userId: user.id, medicineId: body.medicineId },
      });
      return ok({ favorite: row });
    }
    return fail("VALIDATION_ERROR", "pharmacyId or medicineId is required.", 422);
  } catch (e) {
    return handleRouteError(e);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireUser(["CUSTOMER", "ADMIN"]);
    const { searchParams } = new URL(request.url);
    const pharmacyId = searchParams.get("pharmacyId");
    const medicineId = searchParams.get("medicineId");
    if (pharmacyId) {
      await prisma.favoritePharmacy.deleteMany({ where: { userId: user.id, pharmacyId } });
    }
    if (medicineId) {
      await prisma.favoriteMedicine.deleteMany({ where: { userId: user.id, medicineId } });
    }
    return ok({ deleted: true });
  } catch (e) {
    return handleRouteError(e);
  }
}
