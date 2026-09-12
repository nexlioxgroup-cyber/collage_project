import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { notify } from "@/lib/settings";
import { requestSchema } from "@/modules/validation";

export async function GET() {
  try {
    const user = await requireUser();
    if (user.role === "CUSTOMER") {
      const requests = await prisma.medicineRequest.findMany({
        where: { customerId: user.id },
        include: { medicine: true, pharmacy: true },
        orderBy: { createdAt: "desc" },
      });
      return ok({ requests });
    }
    const staff = await prisma.pharmacyStaff.findMany({ where: { userId: user.id } });
    const requests = await prisma.medicineRequest.findMany({
      where: user.role === "ADMIN" ? {} : { pharmacyId: { in: staff.map((s) => s.pharmacyId) } },
      include: { medicine: true, pharmacy: true, customer: { select: { name: true, phone: true } } },
      orderBy: { createdAt: "desc" },
    });
    return ok({ requests });
  } catch (e) {
    return handleRouteError(e);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(["CUSTOMER", "ADMIN"]);
    const parsed = requestSchema.safeParse(await parseJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid request.", 422);
    const pharmacy = await prisma.pharmacy.findUnique({ where: { id: parsed.data.pharmacyId } });
    if (!pharmacy || pharmacy.status !== "VERIFIED") {
      return fail("PHARMACY_NOT_VERIFIED", "This pharmacy cannot receive requests yet.", 400);
    }
    const medicine = await prisma.medicine.findUnique({ where: { id: parsed.data.medicineId } });
    if (!medicine) return fail("MEDICINE_NOT_FOUND", "Medicine not found", 404);
    const inventory = await prisma.pharmacyMedicine.findUnique({
      where: { pharmacyId_medicineId: { pharmacyId: pharmacy.id, medicineId: medicine.id } },
    });
    const created = await prisma.medicineRequest.create({
      data: {
        customerId: user.id,
        pharmacyId: pharmacy.id,
        medicineId: medicine.id,
        inventoryId: inventory?.id,
        quantity: parsed.data.quantity,
        note: parsed.data.note,
      },
      include: { medicine: true, pharmacy: true },
    });
    const owners = await prisma.pharmacyStaff.findMany({
      where: { pharmacyId: pharmacy.id, staffRole: { in: ["OWNER", "MANAGER"] } },
    });
    await Promise.all(
      owners.map((o) =>
        notify(o.userId, "REQUEST", "New medicine request", `${medicine.name} × ${parsed.data.quantity}`, {
          requestId: created.id,
        }),
      ),
    );
    return ok({ request: created }, "Request sent", 201);
  } catch (e) {
    return handleRouteError(e);
  }
}
