import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { boundingBox, calculateDistance } from "@/lib/geo";
import { getOpenState } from "@/lib/hours";

export async function getNearbyPharmacies(input: {
  lat: number;
  lng: number;
  radiusKm: number;
  verifiedOnly?: boolean;
  openNow?: boolean;
  medicineId?: string;
  sort?: "distance" | "rating" | "price" | "open";
}) {
  const box = boundingBox(input.lat, input.lng, input.radiusKm);
  const pharmacies = await prisma.pharmacy.findMany({
    where: {
      status: input.verifiedOnly === false ? undefined : "VERIFIED",
      latitude: { gte: box.minLat, lte: box.maxLat },
      longitude: { gte: box.minLng, lte: box.maxLng },
      ...(input.medicineId
        ? {
            inventory: {
              some: {
                medicineId: input.medicineId,
                disabled: false,
                availability: { not: "OUT_OF_STOCK" },
              },
            },
          }
        : {}),
    },
    include: {
      hours: true,
      inventory: input.medicineId
        ? { where: { medicineId: input.medicineId, disabled: false }, take: 1 }
        : { where: { disabled: false, availability: { not: "OUT_OF_STOCK" } }, take: 3 },
      _count: { select: { inventory: true } },
    },
  });

  const withDistance = pharmacies
    .map((p) => {
      const distanceKm = calculateDistance(input.lat, input.lng, p.latitude, p.longitude);
      const openState = getOpenState(p.hours);
      const match = p.inventory[0];
      return {
        ...p,
        distanceKm,
        openState,
        matchingMedicines: p.inventory.length,
        startingPricePaise: match?.pricePaise ?? null,
        inventoryMatch: match ?? null,
      };
    })
    .filter((p) => p.distanceKm <= input.radiusKm)
    .filter((p) => (input.openNow ? p.openState !== "CLOSED" : true));

  const sort = input.sort ?? "distance";
  withDistance.sort((a, b) => {
    if (sort === "rating") return b.ratingAverage - a.ratingAverage || a.distanceKm - b.distanceKm;
    if (sort === "price") {
      const ap = a.startingPricePaise ?? Number.MAX_SAFE_INTEGER;
      const bp = b.startingPricePaise ?? Number.MAX_SAFE_INTEGER;
      return ap - bp || a.distanceKm - b.distanceKm;
    }
    if (sort === "open") {
      const av = a.openState === "CLOSED" ? 1 : 0;
      const bv = b.openState === "CLOSED" ? 1 : 0;
      return av - bv || a.distanceKm - b.distanceKm;
    }
    return a.distanceKm - b.distanceKm;
  });

  return withDistance;
}

export function pharmacyPublicSelect() {
  return {
    id: true,
    slug: true,
    name: true,
    description: true,
    phone: true,
    email: true,
    address: true,
    city: true,
    state: true,
    pincode: true,
    latitude: true,
    longitude: true,
    type: true,
    status: true,
    ratingAverage: true,
    ratingCount: true,
    hours: true,
  } satisfies Prisma.PharmacySelect;
}
