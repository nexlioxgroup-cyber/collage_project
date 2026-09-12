import { prisma } from "@/lib/prisma";
import { fail, ok } from "@/lib/http";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const medicine = await prisma.medicine.findFirst({
    where: { OR: [{ id }, { slug: id }], active: true },
    include: {
      category: true,
      brand: true,
      alternativesAs: { include: { alternative: true } },
    },
  });
  if (!medicine) return fail("MEDICINE_NOT_FOUND", "Medicine not found", 404);
  return ok({ medicine });
}
