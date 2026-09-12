import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireUser(["ADMIN"]);
    const logs = await prisma.adminAction.findMany({
      include: { admin: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return ok({ logs });
  } catch (e) {
    return handleRouteError(e);
  }
}
