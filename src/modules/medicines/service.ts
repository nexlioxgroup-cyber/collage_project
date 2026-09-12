import { prisma } from "@/lib/prisma";
import { normalizeSearch } from "@/lib/search";

export async function searchMedicines(query: string, take = 12) {
  const q = normalizeSearch(query);
  if (!q) return [];

  const rows = await prisma.$queryRaw<
    Array<{
      id: string;
      slug: string;
      name: string;
      genericName: string;
      brandName: string | null;
      manufacturerName: string | null;
      strength: string | null;
      dosageForm: string;
      prescriptionRequired: boolean;
      rank: number;
    }>
  >`
    SELECT id, slug, name, "genericName", "brandName", "manufacturerName", strength, "dosageForm", "prescriptionRequired",
      similarity("searchText", ${q}) AS rank
    FROM "Medicine"
    WHERE active = true
      AND (
        "searchText" ILIKE ${"%" + q + "%"}
        OR similarity("searchText", ${q}) > 0.18
      )
    ORDER BY rank DESC, name ASC
    LIMIT ${take};
  `;

  return rows;
}
