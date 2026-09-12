import { getNearbyPharmacies } from "@/modules/pharmacies/service";
import { fail, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { getFreshness, relativeUpdated } from "@/lib/freshness";
import { getFreshnessConfig } from "@/lib/settings";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const medicine = await prisma.medicine.findFirst({ where: { OR: [{ id }, { slug: id }] } });
  if (!medicine) return fail("MEDICINE_NOT_FOUND", "Medicine not found", 404);

  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const radius = Number(searchParams.get("radius") ?? 5);
  const sort = (searchParams.get("sort") ?? "price") as "distance" | "rating" | "price" | "open";

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return fail("INVALID_LOCATION", "Location is required to compare nearby prices.", 400);
  }

  const pharmacies = await getNearbyPharmacies({
    lat,
    lng,
    radiusKm: radius,
    medicineId: medicine.id,
    sort,
    verifiedOnly: true,
  });
  const freshness = await getFreshnessConfig();

  const offers = pharmacies
    .filter((p) => p.inventoryMatch)
    .map((p) => ({
      pharmacyId: p.id,
      slug: p.slug,
      name: p.name,
      verified: p.status === "VERIFIED",
      ratingAverage: p.ratingAverage,
      distanceKm: Number(p.distanceKm.toFixed(2)),
      openState: p.openState,
      pricePaise: p.inventoryMatch!.pricePaise,
      mrpPaise: p.inventoryMatch!.mrpPaise,
      savePaise: Math.max(0, p.inventoryMatch!.mrpPaise - p.inventoryMatch!.pricePaise),
      availability: p.inventoryMatch!.availability,
      stockQuantity: p.inventoryMatch!.stockQuantity,
      updatedAt: p.inventoryMatch!.updatedAt,
      updatedLabel: relativeUpdated(p.inventoryMatch!.updatedAt),
      freshness: getFreshness(p.inventoryMatch!.updatedAt, new Date(), freshness),
    }));

  const lowest = offers.reduce((min, o) => (o.pricePaise < min ? o.pricePaise : min), Number.MAX_SAFE_INTEGER);
  const nearest = offers.reduce((min, o) => (o.distanceKm < min ? o.distanceKm : min), Number.MAX_SAFE_INTEGER);
  const bestRated = offers.reduce((max, o) => (o.ratingAverage > max ? o.ratingAverage : max), 0);

  return ok({
    medicine,
    offers: offers.map((o) => ({
      ...o,
      badges: [
        o.pricePaise === lowest ? "LOWEST_PRICE" : null,
        o.distanceKm === nearest ? "NEAREST" : null,
        o.ratingAverage === bestRated && bestRated > 0 ? "BEST_RATED" : null,
      ].filter(Boolean),
    })),
  });
}
