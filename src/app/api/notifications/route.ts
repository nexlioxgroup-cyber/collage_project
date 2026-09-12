import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await requireUser();
    const notifications = await prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 40,
    });
    return ok({ notifications });
  } catch (e) {
    return handleRouteError(e);
  }
}
