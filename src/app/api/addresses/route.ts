import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET() {
  try {
    const user = await requireUser(["CUSTOMER", "ADMIN"]);
    const addresses = await prisma.customerAddress.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
    return ok({ addresses });
  } catch (e) {
    return handleRouteError(e);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(["CUSTOMER", "ADMIN"]);
    const parsed = z
      .object({
        label: z.string().min(2),
        line1: z.string().min(3),
        line2: z.string().optional(),
        city: z.string().min(2),
        state: z.string().min(2),
        pincode: z.string().min(4),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
      })
      .safeParse(await parseJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid address.", 422);
    const address = await prisma.customerAddress.create({ data: { ...parsed.data, userId: user.id } });
    return ok({ address }, "Address saved", 201);
  } catch (e) {
    return handleRouteError(e);
  }
}
