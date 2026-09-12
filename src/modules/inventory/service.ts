import { rupeesToPaise } from "@/lib/money";
import { prisma } from "@/lib/prisma";
import { notify } from "@/lib/settings";

export async function upsertInventory(input: {
  pharmacyId: string;
  medicineId: string;
  price: number;
  mrp: number;
  stockQuantity: number;
  availability: "IN_STOCK" | "LIMITED" | "OUT_OF_STOCK";
  userId: string;
}) {
  const pricePaise = rupeesToPaise(input.price);
  const mrpPaise = rupeesToPaise(input.mrp);
  if (pricePaise > mrpPaise) {
    throw Object.assign(new Error("Price cannot exceed MRP"), { code: "INVALID_PRICE" });
  }

  const existing = await prisma.pharmacyMedicine.findUnique({
    where: { pharmacyId_medicineId: { pharmacyId: input.pharmacyId, medicineId: input.medicineId } },
  });

  if (!existing) {
    return prisma.pharmacyMedicine.create({
      data: {
        pharmacyId: input.pharmacyId,
        medicineId: input.medicineId,
        pricePaise,
        mrpPaise,
        stockQuantity: input.stockQuantity,
        availability: input.availability,
        priceHistory: {
          create: {
            oldPricePaise: pricePaise,
            newPricePaise: pricePaise,
            changedById: input.userId,
          },
        },
      },
      include: { medicine: true },
    });
  }

  const updated = await prisma.pharmacyMedicine.update({
    where: { id: existing.id },
    data: {
      pricePaise,
      mrpPaise,
      stockQuantity: input.stockQuantity,
      availability: input.availability,
    },
    include: { medicine: true },
  });

  if (existing.pricePaise !== pricePaise) {
    await prisma.medicinePriceHistory.create({
      data: {
        pharmacyMedicineId: existing.id,
        oldPricePaise: existing.pricePaise,
        newPricePaise: pricePaise,
        changedById: input.userId,
      },
    });
  }

  return updated;
}

export async function maybeNotifyLowStock(pharmacyId: string) {
  const pharmacy = await prisma.pharmacy.findUnique({
    where: { id: pharmacyId },
    include: {
      inventory: true,
      staff: { where: { staffRole: { in: ["OWNER", "MANAGER"] } } },
    },
  });
  if (!pharmacy) return;
  const low = pharmacy.inventory.filter(
    (i) => !i.disabled && i.stockQuantity <= pharmacy.lowStockThreshold && i.availability !== "OUT_OF_STOCK",
  );
  if (!low.length) return;
  await Promise.all(
    pharmacy.staff.map((s) =>
      notify(
        s.userId,
        "STOCK",
        `${low.length} medicines are running low.`,
        `Stock is at or below ${pharmacy.lowStockThreshold} for ${low.length} items.`,
        { count: low.length },
      ),
    ),
  );
}
