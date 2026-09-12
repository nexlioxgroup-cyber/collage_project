import { hashPassword } from "@/lib/auth";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createHash, randomBytes } from "crypto";
import { z } from "zod";

export async function POST(request: Request) {
  if (!rateLimit(`forgot:${clientIp(request)}`, 5, 15 * 60_000).ok) {
    return fail("RATE_LIMITED", "Too many requests.", 429);
  }
  const parsed = z.object({ email: z.string().email() }).safeParse(await parseJson(request));
  if (!parsed.success) return fail("VALIDATION_ERROR", "Enter a valid email.", 422);
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user) return ok({ sent: true }, "If that account exists, a reset link was created.");

  const raw = randomBytes(32).toString("hex");
  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash: createHash("sha256").update(raw).digest("hex"),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  });
  return ok({ sent: true, resetUrl: `/reset-password?token=${raw}` }, "Reset link created (development).");
}

export async function PUT(request: Request) {
  const parsed = z
    .object({ token: z.string().min(10), password: z.string().min(8) })
    .safeParse(await parseJson(request));
  if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid reset payload.", 422);
  const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");
  const row = await prisma.passwordResetToken.findFirst({
    where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
  });
  if (!row) return fail("INVALID_TOKEN", "This reset link is invalid or expired.", 400);
  await prisma.$transaction([
    prisma.user.update({ where: { id: row.userId }, data: { passwordHash: await hashPassword(parsed.data.password) } }),
    prisma.passwordResetToken.update({ where: { id: row.id }, data: { usedAt: new Date() } }),
  ]);
  return ok({ reset: true }, "Password updated.");
}
