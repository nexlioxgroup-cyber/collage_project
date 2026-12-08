import { requireUser } from "@/lib/auth";
import type { SessionUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { getPharmacyAccess, PERMISSIONS } from "@/lib/rbac";
import { notify } from "@/lib/settings";
import { z } from "zod";

async function requireManager(user: SessionUser, pharmacyId: string) {
  const access = await getPharmacyAccess(user, pharmacyId);
  if (!access.ok || access.staffRole !== "OWNER") {
    const error = new Error("FORBIDDEN");
    (error as Error & { code: string }).code = "FORBIDDEN";
    throw error;
  }
}

export async function GET(request: Request) {
  try {
    const user = await requireUser(["PHARMACY_OWNER", "PHARMACY_STAFF", "ADMIN"]);
    const pharmacyId = new URL(request.url).searchParams.get("pharmacyId");
    if (!pharmacyId) return fail("VALIDATION_ERROR", "pharmacyId is required.", 422);
    await requireManager(user, pharmacyId);
    const staff = await prisma.pharmacyStaff.findMany({
      where: { pharmacyId },
      include: { user: { select: { id: true, email: true, name: true, role: true } } },
      orderBy: { invitedAt: "asc" },
    });
    return ok({ staff });
  } catch (e) {
    return handleRouteError(e);
  }
}

const inviteSchema = z.object({
  pharmacyId: z.string().min(1),
  email: z.string().email(),
  staffRole: z.enum(["OWNER", "MANAGER", "STAFF"]).default("STAFF"),
  permissions: z.array(z.enum(PERMISSIONS)).default([]),
});

export async function POST(request: Request) {
  try {
    const user = await requireUser(["PHARMACY_OWNER", "PHARMACY_STAFF", "ADMIN"]);
    const parsed = inviteSchema.safeParse(await parseJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid staff invite payload.", 422);
    const { pharmacyId, email, staffRole, permissions } = parsed.data;
    await requireManager(user, pharmacyId);

    const target = await prisma.user.findUnique({ where: { email } });
    if (!target) return fail("USER_NOT_FOUND", "No account exists with that email.", 404);
    if (target.role === "ADMIN") return fail("FORBIDDEN", "Admin accounts cannot be added as staff.", 403);

    const existing = await prisma.pharmacyStaff.findUnique({
      where: { pharmacyId_userId: { pharmacyId, userId: target.id } },
    });
    if (existing) return fail("ALREADY_MEMBER", "That user is already staff of this pharmacy.", 409);

    if (target.role === "CUSTOMER" || target.role === "PHARMACY_STAFF") {
      await prisma.user.update({ where: { id: target.id }, data: { role: "PHARMACY_STAFF" } });
    }

    const staff = await prisma.pharmacyStaff.create({
      data: { pharmacyId, userId: target.id, staffRole, permissions },
      include: { user: { select: { id: true, email: true, name: true, role: true } } },
    });
    await notify(target.id, "SYSTEM", "Added to pharmacy staff", "You were added to a pharmacy team on MediFind.");
    return ok({ staff, message: "Staff added. New members may need to sign out and back in." });
  } catch (e) {
    return handleRouteError(e);
  }
}