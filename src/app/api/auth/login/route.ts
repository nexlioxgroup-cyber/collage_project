import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/modules/validation";

export async function POST(request: Request) {
  const limited = rateLimit(`login:${clientIp(request)}`, 12, 10 * 60_000);
  if (!limited.ok) return fail("RATE_LIMITED", "Too many login attempts.", 429);

  const body = await parseJson<unknown>(request);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return fail("VALIDATION_ERROR", "Enter a valid email and password.", 422);

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return fail("INVALID_LOGIN", "Email or password is incorrect.", 401);
  }

  await setSessionCookie({ id: user.id, email: user.email, name: user.name, role: user.role });
  return ok({ user: { id: user.id, email: user.email, name: user.name, role: user.role } }, "Signed in");
}
