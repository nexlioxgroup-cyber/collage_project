import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { medicineSearchText } from "@/lib/search";
import { uniqueSlug } from "@/lib/slug";
import { z } from "zod";

const medicineSchema = z.object({
  name: z.string().min(2),
  genericName: z.string().min(2),
  brandName: z.string().optional(),
  manufacturerName: z.string().optional(),
  strength: z.string().optional(),
  dosageForm: z.string().min(2),
  packSize: z.string().optional(),
  sku: z.string().optional(),
  description: z.string().optional(),
  prescriptionRequired: z.boolean().default(false),
  categoryId: z.string().optional(),
});

export async function GET() {
  try {
    await requireUser(["ADMIN"]);
    const medicines = await prisma.medicine.findMany({ include: { category: true }, orderBy: { name: "asc" } });
    return ok({ medicines });
  } catch (e) {
    return handleRouteError(e);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireUser(["ADMIN"]);
    const parsed = medicineSchema.safeParse(await parseJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid medicine.", 422);
    const slug = await uniqueSlug(parsed.data.name, async (s) => Boolean(await prisma.medicine.findUnique({ where: { slug: s } })));
    const medicine = await prisma.medicine.create({
      data: {
        ...parsed.data,
        slug,
        searchText: medicineSearchText(parsed.data),
      },
    });
    await prisma.adminAction.create({
      data: { adminId: admin.id, action: "CREATE_MEDICINE", entityType: "MEDICINE", entityId: medicine.id },
    });
    return ok({ medicine }, "Medicine created", 201);
  } catch (e) {
    return handleRouteError(e);
  }
}
