import { prisma } from "@/lib/prisma";
import { ok } from "@/lib/http";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim();
  const medicines = await prisma.medicine.findMany({
    where: {
      active: true,
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { genericName: { contains: q, mode: "insensitive" } },
              { brandName: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { name: "asc" },
    take: 60,
  });
  return ok({ medicines });
}
