import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireUser(["ADMIN"]);
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      select: { id: true, name: true, email: true, role: true, phone: true, createdAt: true },
    });
    return ok({ users });
  } catch (e) {
    return handleRouteError(e);
  }
}
