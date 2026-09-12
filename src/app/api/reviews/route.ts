import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/modules/validation";

export async function POST(request: Request) {
  try {
    const user = await requireUser(["CUSTOMER"]);
    const parsed = reviewSchema.safeParse(await parseJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid review.", 422);
    const existing = await prisma.review.findUnique({
      where: { userId_pharmacyId: { userId: user.id, pharmacyId: parsed.data.pharmacyId } },
    });
    if (existing) return fail("DUPLICATE_REVIEW", "You have already reviewed this pharmacy.", 409);
    const review = await prisma.review.create({
      data: { ...parsed.data, userId: user.id },
    });
    const agg = await prisma.review.aggregate({
      where: { pharmacyId: parsed.data.pharmacyId, status: "PUBLISHED" },
      _avg: { rating: true },
      _count: true,
    });
    await prisma.pharmacy.update({
      where: { id: parsed.data.pharmacyId },
      data: { ratingAverage: agg._avg.rating ?? 0, ratingCount: agg._count },
    });
    return ok({ review }, "Review published", 201);
  } catch (e) {
    return handleRouteError(e);
  }
}
