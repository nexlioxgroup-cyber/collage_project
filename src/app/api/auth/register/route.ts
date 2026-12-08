import { hashPassword, setSessionCookie } from "@/lib/auth";
import { env } from "@/lib/env";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { registerSchema } from "@/modules/validation";
import { createHash, randomBytes } from "crypto";

export async function POST(request: Request) {
  const limited = rateLimit(`register:${clientIp(request)}`, 8, 10 * 60_000);
  if (!limited.ok) return fail("RATE_LIMITED", "Too many attempts. Try again later.", 429);

  const body = await parseJson<unknown>(request);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return fail("VALIDATION_ERROR", "Please check the form fields.", 422, parsed.error.flatten());

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email: parsed.data.email.toLowerCase() }, { phone: parsed.data.phone }] },
  });
  if (existing) return fail("EMAIL_TAKEN", "An account with this email or phone already exists.", 409);

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      passwordHash: await hashPassword(parsed.data.password),
      role: "CUSTOMER",
    },
  });

  const raw = randomBytes(32).toString("hex");
  await prisma.emailVerificationToken.create({
    data: {
      userId: user.id,
      tokenHash: createHash("sha256").update(raw).digest("hex"),
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
    },
  });

  await setSessionCookie({ id: user.id, email: user.email, name: user.name, role: user.role });

  const verifyUrl = env.appUrl + "/verify-email?token=" + raw;

  return ok(
    {
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      email: user.email,
      emailVerificationRequired: process.env.EMAIL_VERIFICATION_REQUIRED === "true",
      verifyUrl,
      devVerifyUrl: process.env.NODE_ENV === "production" ? undefined : verifyUrl,
    },
    "Account created. Please verify your email.",
    201,
  );
}
