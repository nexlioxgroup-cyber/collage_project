import { prisma } from "@/lib/prisma";
import { fail, ok } from "@/lib/http";
import { getOpenState } from "@/lib/hours";
import { getFreshness, relativeUpdated } from "@/lib/freshness";
import { getFreshnessConfig } from "@/lib/settings";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const pharmacy = await prisma.pharmacy.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: {
      hours: { orderBy: { weekday: "asc" } },
      inventory: {
        where: { disabled: false },
        include: { medicine: true },
        orderBy: { updatedAt: "desc" },
        take: 40,
      },
      reviews: {
        where: { status: "PUBLISHED" },
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });
  if (!pharmacy) return fail("PHARMACY_NOT_FOUND", "Pharmacy not found", 404);
  if (pharmacy.status !== "VERIFIED") {
    return fail("PHARMACY_NOT_VERIFIED", "This pharmacy is not yet available in public search.", 404);
  }
  const freshness = await getFreshnessConfig();
  return ok({
    pharmacy: {
      ...pharmacy,
      verified: true,
      openState: getOpenState(pharmacy.hours),
      inventory: pharmacy.inventory.map((item) => ({
        ...item,
        freshness: getFreshness(item.updatedAt, new Date(), freshness),
        updatedLabel: relativeUpdated(item.updatedAt),
      })),
    },
  });
}
