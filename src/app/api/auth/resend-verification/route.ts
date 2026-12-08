import { env } from "@/lib/env";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createHash, randomBytes } from "crypto";
import { z } from "zod";

export async function POST(request: Request) {
  const limited = rateLimit(`resend-verify:${clientIp(request)}`, 5, 15 * 60_000);
  if (!limited.ok) return fail("RATE_LIMITED", "Too many requests. Try again later.", 429);

  const parsed = z.object({ email: z.string().email() }).safeParse(await parseJson(request));
  if (!parsed.success) return fail("VALIDATION_ERROR", "Enter a valid email address.", 422);

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user) return ok({ sent: true }, "If that account needs verification, a new link was created.");
  if (user.emailVerifiedAt) return ok({ sent: true, alreadyVerified: true }, "This email is already verified.");

  const raw = randomBytes(32).toString("hex");
  await prisma.$transaction([
    prisma.emailVerificationToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    }),
    prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash: createHash("sha256").update(raw).digest("hex"),
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
      },
    }),
  ]);

  const verifyUrl = env.appUrl + "/verify-email?token=" + raw;
  return ok(
    {
      sent: true,
      verifyUrl: process.env.NODE_ENV === "production" ? undefined : verifyUrl,
    },
    "Verification link created.",
  );
}
