import { prisma } from "@/lib/prisma";
import type { SessionUser } from "@/lib/auth";

export const PERMISSIONS = [
  "VIEW_INVENTORY",
  "EDIT_INVENTORY",
  "VIEW_REQUESTS",
  "MANAGE_REQUESTS",
  "VIEW_ORDERS",
  "MANAGE_ORDERS",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const OWNER_PERMS: Permission[] = [...PERMISSIONS];

export async function getPharmacyAccess(user: SessionUser, pharmacyId: string) {
  if (user.role === "ADMIN") {
    return { ok: true as const, permissions: OWNER_PERMS, staffRole: "OWNER" as const };
  }
  const staff = await prisma.pharmacyStaff.findUnique({
    where: { pharmacyId_userId: { pharmacyId, userId: user.id } },
  });
  if (!staff) return { ok: false as const };
  const permissions =
    staff.staffRole === "OWNER" || staff.staffRole === "MANAGER"
      ? OWNER_PERMS
      : (staff.permissions as Permission[]);
  return { ok: true as const, permissions, staffRole: staff.staffRole };
}

export async function assertPharmacyPermission(
  user: SessionUser,
  pharmacyId: string,
  permission: Permission,
) {
  const access = await getPharmacyAccess(user, pharmacyId);
  if (!access.ok || !access.permissions.includes(permission)) {
    const error = new Error("FORBIDDEN");
    (error as Error & { code: string }).code = "FORBIDDEN";
    throw error;
  }
  return access;
}

export async function pharmaciesForUser(user: SessionUser) {
  if (user.role === "ADMIN") {
    return prisma.pharmacy.findMany({ orderBy: { name: "asc" } });
  }
  return prisma.pharmacy.findMany({
    where: { staff: { some: { userId: user.id } } },
    orderBy: { name: "asc" },
  });
}
