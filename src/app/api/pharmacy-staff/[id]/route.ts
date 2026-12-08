import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { getPharmacyAccess } from "@/lib/rbac";
import { z } from "zod";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(["PHARMACY_OWNER", "PHARMACY_STAFF", "ADMIN"]);
    const { id } = await context.params;
    const record = await prisma.pharmacyStaff.findUnique({ where: { id } });
    if (!record) return fail("STAFF_NOT_FOUND", "Staff member not found.", 404);
    const access = await getPharmacyAccess(user, record.pharmacyId);
    if (!access.ok || access.staffRole !== "OWNER") {
      return fail("FORBIDDEN", "Only the pharmacy owner can manage staff.", 403);
    }
    const parsed = z
      .object({
        staffRole: z.enum(["OWNER", "MANAGER", "STAFF"]).optional(),
        permissions: z.array(z.string()).optional(),
      })
      .safeParse(await parseJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid staff update.", 422);
    if (parsed.data.staffRole === "OWNER") {
      return fail("FORBIDDEN", "Ownership cannot be transferred through this form.", 403);
    }
    const staff = await prisma.pharmacyStaff.update({
      where: { id },
      data: {
        ...(parsed.data.staffRole ? { staffRole: parsed.data.staffRole } : {}),
        ...(parsed.data.permissions ? { permissions: parsed.data.permissions } : {}),
      },
      include: { user: { select: { id: true, email: true, name: true, role: true } } },
    });
    return ok({ staff });
  } catch (e) {
    return handleRouteError(e);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(["PHARMACY_OWNER", "PHARMACY_STAFF", "ADMIN"]);
    const { id } = await context.params;
    const record = await prisma.pharmacyStaff.findUnique({ where: { id } });
    if (!record) return fail("STAFF_NOT_FOUND", "Staff member not found.", 404);
    if (record.staffRole === "OWNER") return fail("FORBIDDEN", "The pharmacy owner cannot be removed.", 403);
    const access = await getPharmacyAccess(user, record.pharmacyId);
    if (!access.ok || access.staffRole !== "OWNER") {
      return fail("FORBIDDEN", "Only the pharmacy owner can manage staff.", 403);
    }
    await prisma.pharmacyStaff.delete({ where: { id } });
    return ok({ removed: id });
  } catch (e) {
    return handleRouteError(e);
  }
}