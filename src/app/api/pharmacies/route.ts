import { prisma } from "@/lib/prisma";
import { ok } from "@/lib/http";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  const city = searchParams.get("city")?.trim();
  const pharmacies = await prisma.pharmacy.findMany({
    where: {
      status: "VERIFIED",
      ...(city ? { city: { contains: city, mode: "insensitive" } } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { address: { contains: q, mode: "insensitive" } },
              { pincode: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: { ratingAverage: "desc" },
    take: 50,
    select: {
      id: true,
      slug: true,
      name: true,
      address: true,
      city: true,
      latitude: true,
      longitude: true,
      status: true,
      ratingAverage: true,
      ratingCount: true,
      phone: true,
    },
  });
  return ok({ pharmacies: pharmacies.map((p) => ({ ...p, verified: true })) });
}
