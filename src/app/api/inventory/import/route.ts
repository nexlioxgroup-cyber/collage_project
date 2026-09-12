import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { assertPharmacyPermission } from "@/lib/rbac";
import { upsertInventory } from "@/modules/inventory/service";
import Papa from "papaparse";

export async function GET() {
  const csv = `medicine_name,strength,dosage_form,price,mrp,stock_quantity,availability
Dolo 650,650 mg,Tablet,32,35,18,IN_STOCK`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": "attachment; filename=inventory-template.csv",
    },
  });
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(["PHARMACY_OWNER", "PHARMACY_STAFF", "ADMIN"]);
    const form = await request.formData();
    const pharmacyId = String(form.get("pharmacyId") ?? "");
    const confirm = form.get("confirm") === "true";
    const file = form.get("file");
    if (!pharmacyId || !(file instanceof File)) return fail("VALIDATION_ERROR", "Pharmacy and CSV file are required.", 422);
    await assertPharmacyPermission(user, pharmacyId, "EDIT_INVENTORY");
    const text = await file.text();
    const parsed = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true });
const errors: { row: number; message: string }[] = [];
    const preview: Array<{
      row: number;
      medicineId: string;
      name: string;
      price: number;
      mrp: number;
      stockQuantity: number;
      availability: "IN_STOCK" | "LIMITED" | "OUT_OF_STOCK";
    }> = [];

    for (const [index, csvRow] of parsed.data.entries()) {
      const rowNumber = index + 2;
      const name = (csvRow["medicine_name"] || "").trim();
      const price = Number(csvRow["price"]);
      const mrp = Number(csvRow["mrp"]);
      const stockQuantity = Number(csvRow["stock_quantity"]);
      const availability = (csvRow["availability"] || "IN_STOCK").toUpperCase();
      if (!name) {
        errors.push({ row: rowNumber, message: "Medicine name is required" });
        continue;
      }
      if (!Number.isFinite(price) || price < 0) {
        errors.push({ row: rowNumber, message: "Price cannot be negative" });
        continue;
      }
      const medicine = await prisma.medicine.findFirst({
        where: {
          active: true,
          OR: [
            { name: { equals: name, mode: "insensitive" } },
            { searchText: { contains: name.toLowerCase() } },
          ],
        },
      });
      if (!medicine) {
        errors.push({ row: rowNumber, message: "Medicine not found" });
        continue;
      }
      if (!["IN_STOCK", "LIMITED", "OUT_OF_STOCK"].includes(availability)) {
        errors.push({ row: rowNumber, message: "Invalid availability" });
        continue;
      }
      preview.push({
        row: rowNumber,
        medicineId: medicine.id,
        name: medicine.name,
        price,
        mrp: Number.isFinite(mrp) ? mrp : price,
        stockQuantity: Number.isFinite(stockQuantity) ? stockQuantity : 0,
        availability: availability as "IN_STOCK" | "LIMITED" | "OUT_OF_STOCK",
      });
    }

    if (!confirm) return ok({ errors, preview, valid: errors.length === 0 });
    if (errors.length) return fail("IMPORT_INVALID", "Fix validation errors before importing.", 400, errors);

    const imported = [];
    for (const item of preview) {
      imported.push(
        await upsertInventory({
          pharmacyId,
          medicineId: item.medicineId,
          price: item.price,
          mrp: item.mrp,
          stockQuantity: item.stockQuantity,
          availability: item.availability,
          userId: user.id,
        }),
      );
    }
    return ok({ imported: imported.length });
  } catch (e) {
    return handleRouteError(e);
  }
}
