import { getNearbyPharmacies } from "@/modules/pharmacies/service";
import { fail, ok } from "@/lib/http";
import { RADIUS_OPTIONS } from "@/lib/geo";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const radius = Number(searchParams.get("radius") ?? 5);
  const sort = (searchParams.get("sort") ?? "distance") as "distance" | "rating" | "price" | "open";
  const medicineId = searchParams.get("medicineId") ?? undefined;
  const openNow = searchParams.get("openNow") === "true";
  const verifiedOnly = searchParams.get("verifiedOnly") !== "false";

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return fail("INVALID_LOCATION", "Latitude and longitude are required.", 400);
  }
  if (!RADIUS_OPTIONS.includes(radius as (typeof RADIUS_OPTIONS)[number]) && ![1, 3, 5, 10, 20].includes(radius)) {
    return fail("INVALID_RADIUS", "Radius must be 1, 3, 5, 10 or 20 km.", 400);
  }

  const pharmacies = await getNearbyPharmacies({
    lat,
    lng,
    radiusKm: radius,
    medicineId,
    openNow,
    verifiedOnly,
    sort,
  });

  return ok({
    pharmacies: pharmacies.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      address: p.address,
      city: p.city,
      latitude: p.latitude,
      longitude: p.longitude,
      status: p.status,
      verified: p.status === "VERIFIED",
      ratingAverage: p.ratingAverage,
      ratingCount: p.ratingCount,
      distanceKm: Number(p.distanceKm.toFixed(2)),
      openState: p.openState,
      matchingMedicines: p.matchingMedicines,
      startingPricePaise: p.startingPricePaise,
      phone: p.phone,
      inventoryMatch: p.inventoryMatch
        ? {
            id: p.inventoryMatch.id,
            pricePaise: p.inventoryMatch.pricePaise,
            mrpPaise: p.inventoryMatch.mrpPaise,
            stockQuantity: p.inventoryMatch.stockQuantity,
            availability: p.inventoryMatch.availability,
            updatedAt: p.inventoryMatch.updatedAt,
          }
        : null,
    })),
  });
}
