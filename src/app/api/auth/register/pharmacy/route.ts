import { hashPassword, setSessionCookie } from "@/lib/auth";
import { env } from "@/lib/env";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { uniqueSlug } from "@/lib/slug";
import { pharmacyRegisterSchema } from "@/modules/validation";
import { PharmacyStatus } from "@prisma/client";

export async function POST(request: Request) {
  const limited = rateLimit(`register-pharmacy:${clientIp(request)}`, 5, 10 * 60_000);
  if (!limited.ok) return fail("RATE_LIMITED", "Too many attempts. Try again later.", 429);

  const body = await parseJson<unknown>(request);
  const parsed = pharmacyRegisterSchema.safeParse(body);
  if (!parsed.success) return fail("VALIDATION_ERROR", "Please check the pharmacy details.", 422, parsed.error.flatten());
  const d = parsed.data;

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email: d.email.toLowerCase() }, { phone: d.phone }] },
  });
  if (existing) return fail("EMAIL_TAKEN", "An account with this email or phone already exists.", 409);

  const status: PharmacyStatus = env.autoVerifyPharmacies ? "VERIFIED" : "PENDING_VERIFICATION";
  const slug = await uniqueSlug(d.pharmacyName, async (s) => Boolean(await prisma.pharmacy.findUnique({ where: { slug: s } })));

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: d.ownerName,
        email: d.email.toLowerCase(),
        phone: d.phone,
        passwordHash: await hashPassword(d.password),
        role: "PHARMACY_OWNER",
        emailVerifiedAt: new Date(),
      },
    });
    const pharmacy = await tx.pharmacy.create({
      data: {
        slug,
        name: d.pharmacyName,
        description:
          d.description?.trim() ||
          `${d.pharmacyName} is a licensed ${d.pharmacyType.toLowerCase()} pharmacy serving ${d.city}.`,
        phone: d.pharmacyPhone,
        email: d.pharmacyEmail,
        address: d.address,
        city: d.city,
        state: d.state,
        pincode: d.pincode,
        latitude: d.latitude,
        longitude: d.longitude,
        type: d.pharmacyType,
        licenseNumber: d.licenseNumber,
        status,
        hours: {
          create: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
            weekday,
            openTime: d.openingTime,
            closeTime: d.closingTime,
            closed: !d.workingDays.includes(weekday),
          })),
        },
        verifications: {
          create: { status, reason: env.autoVerifyPharmacies ? "Auto-verified in development" : "Submitted" },
        },
        staff: {
          create: {
            userId: user.id,
            staffRole: "OWNER",
            permissions: ["VIEW_INVENTORY", "EDIT_INVENTORY", "VIEW_REQUESTS", "MANAGE_REQUESTS", "VIEW_ORDERS", "MANAGE_ORDERS"],
            acceptedAt: new Date(),
          },
        },
      },
    });
    return { user, pharmacy };
  });

  await setSessionCookie({
    id: result.user.id,
    email: result.user.email,
    name: result.user.name,
    role: result.user.role,
  });

  return ok(
    { pharmacy: { id: result.pharmacy.id, slug: result.pharmacy.slug, status: result.pharmacy.status } },
    status === "VERIFIED" ? "Pharmacy registered." : "Pharmacy submitted for verification.",
    201,
  );
}
