import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { expandSearchTerms, normalizeSearch } from "@/lib/search";

export async function searchMedicines(query: string, take = 12) {
  const q = normalizeSearch(query);
  if (!q) return [];

  const terms = expandSearchTerms(q);
  const conditions = [
    ...terms.map((term) => Prisma.sql`m."searchText" ILIKE ${"%" + term + "%"}`),
    Prisma.sql`similarity(m."searchText", ${q}) > 0.15`,
  ];
  const where = Prisma.join(conditions, " OR ");

  const termScores = terms.map(
    (term) => Prisma.sql`CASE
      WHEN lower(m."genericName") = ${term} THEN 0.9
      WHEN lower(m."brandName") = ${term} THEN 0.85
      WHEN lower(m.name) = ${term} THEN 0.8
      WHEN lower(m.name) LIKE ${term + "%"} THEN 0.75
      WHEN m."genericName" ILIKE ${"%" + term + "%"} THEN 0.7
      ELSE 0 END`,
  );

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
      categoryName: string | null;
      rank: number;
    }>
  >`
    SELECT m.id, m.slug, m.name, m."genericName", m."brandName", m."manufacturerName", m.strength, m."dosageForm", m."prescriptionRequired",
      c.name AS "categoryName",
      GREATEST(
        similarity(m."searchText", ${q}),
        CASE WHEN lower(m.name) = ${q} THEN 1.0 ELSE 0 END,
        CASE WHEN lower(m.name) LIKE ${q + "%"} THEN 0.9 ELSE 0 END,
        ${Prisma.join(termScores, ", ")},
        CASE WHEN m."searchText" ILIKE ${"%" + q + "%"} THEN 0.6 ELSE 0 END
      ) AS rank
    FROM "Medicine" m
    LEFT JOIN "Category" c ON c.id = m."categoryId"
    WHERE m.active = true
      AND (${where})
    ORDER BY rank DESC, length(m.name) ASC, m.name ASC
    LIMIT ${take};
  `;

  return rows;
}

export async function searchPharmacies(query: string, take = 4) {
  const q = query.trim();
  if (q.length < 2) return [];
  return prisma.pharmacy.findMany({
    where: {
      status: "VERIFIED",
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { city: { contains: q, mode: "insensitive" } },
        { address: { contains: q, mode: "insensitive" } },
        { pincode: { contains: q } },
      ],
    },
    orderBy: [{ ratingAverage: "desc" }],
    take,
    select: {
      id: true,
      slug: true,
      name: true,
      city: true,
      address: true,
      ratingAverage: true,
      ratingCount: true,
    },
  });
}
