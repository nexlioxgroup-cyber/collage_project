import { requireUser, verifyPassword, hashPassword } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function POST(request: Request) {
  try {
    const session = await requireUser();
    const parsed = z
      .object({ currentPassword: z.string(), newPassword: z.string().min(8) })
      .safeParse(await parseJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid password payload.", 422);
    const user = await prisma.user.findUnique({ where: { id: session.id } });
    if (!user || !(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) {
      return fail("INVALID_LOGIN", "Current password is incorrect.", 400);
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await hashPassword(parsed.data.newPassword) },
    });
    return ok({ changed: true });
  } catch (e) {
    return handleRouteError(e);
  }
}
