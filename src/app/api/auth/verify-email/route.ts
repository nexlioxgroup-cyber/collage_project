import { prisma } from "@/lib/prisma";
import { fail, ok, parseJson } from "@/lib/http";
import { createHash } from "crypto";
import { z } from "zod";

export async function POST(request: Request) {
  const parsed = z.object({ token: z.string().min(10) }).safeParse(await parseJson(request));
  if (!parsed.success) return fail("VALIDATION_ERROR", "Missing token.", 422);
  const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");
  const row = await prisma.emailVerificationToken.findFirst({
    where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
  });
  if (!row) return fail("INVALID_TOKEN", "Verification link is invalid or expired.", 400);
  await prisma.$transaction([
    prisma.user.update({ where: { id: row.userId }, data: { emailVerifiedAt: new Date() } }),
    prisma.emailVerificationToken.update({ where: { id: row.id }, data: { usedAt: new Date() } }),
  ]);
  return ok({ verified: true }, "Email verified.");
}
