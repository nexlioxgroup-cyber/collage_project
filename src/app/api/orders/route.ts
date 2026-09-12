import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { pharmaciesForUser } from "@/lib/rbac";

export async function GET() {
  try {
    const user = await requireUser();
    if (user.role === "CUSTOMER") {
      const orders = await prisma.order.findMany({
        where: { customerId: user.id },
        include: { items: { include: { medicine: true } }, pharmacy: true },
        orderBy: { createdAt: "desc" },
      });
      return ok({ orders });
    }
    const pharmacies = await pharmaciesForUser(user);
    const orders = await prisma.order.findMany({
      where: user.role === "ADMIN" ? {} : { pharmacyId: { in: pharmacies.map((p) => p.id) } },
      include: { items: { include: { medicine: true } }, customer: { select: { name: true, email: true } }, pharmacy: true },
      orderBy: { createdAt: "desc" },
    });
    return ok({ orders });
  } catch (e) {
    return handleRouteError(e);
  }
}
