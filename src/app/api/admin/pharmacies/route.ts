import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { notify } from "@/lib/settings";
import { z } from "zod";

export async function GET() {
  try {
    await requireUser(["ADMIN"]);
    const pharmacies = await prisma.pharmacy.findMany({
      include: { staff: { include: { user: { select: { email: true, name: true } } } } },
      orderBy: { createdAt: "desc" },
    });
    return ok({ pharmacies });
  } catch (e) {
    return handleRouteError(e);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireUser(["ADMIN"]);
    const parsed = z
      .object({
        pharmacyId: z.string(),
        action: z.enum(["APPROVE", "REJECT", "SUSPEND", "REACTIVATE"]),
        reason: z.string().optional(),
      })
      .safeParse(await parseJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid verification payload.", 422);
    const statusMap = {
      APPROVE: "VERIFIED",
      REJECT: "REJECTED",
      SUSPEND: "SUSPENDED",
      REACTIVATE: "VERIFIED",
    } as const;
    const status = statusMap[parsed.data.action];
    const pharmacy = await prisma.pharmacy.update({
      where: { id: parsed.data.pharmacyId },
      data: { status },
      include: { staff: { where: { staffRole: "OWNER" } } },
    });
    await prisma.pharmacyVerification.create({
      data: { pharmacyId: pharmacy.id, status, reason: parsed.data.reason, adminId: admin.id },
    });
    await prisma.adminAction.create({
      data: {
        adminId: admin.id,
        action: parsed.data.action,
        entityType: "PHARMACY",
        entityId: pharmacy.id,
        metadata: { reason: parsed.data.reason },
      },
    });
    await Promise.all(
      pharmacy.staff.map((s) =>
        notify(s.userId, "VERIFICATION", `Pharmacy ${status.toLowerCase().replace("_", " ")}`, parsed.data.reason || `Admin ${parsed.data.action.toLowerCase()}d your pharmacy.`),
      ),
    );
    return ok({ pharmacy });
  } catch (e) {
    return handleRouteError(e);
  }
}
