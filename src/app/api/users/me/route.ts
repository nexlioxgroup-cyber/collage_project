import { getSession, requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET() {
  const session = await getSession();
  if (!session) return fail("UNAUTHORIZED", "Not signed in", 401);
  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { id: true, email: true, name: true, role: true, phone: true, emailVerifiedAt: true, image: true },
  });
  return ok({ user });
}

const patchSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  phone: z.string().min(8).max(20).optional(),
});

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const parsed = patchSchema.safeParse(await parseJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid profile data", 422);
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: parsed.data,
      select: { id: true, email: true, name: true, role: true, phone: true },
    });
    return ok({ user: updated });
  } catch (e) {
    return handleRouteError(e);
  }
}
