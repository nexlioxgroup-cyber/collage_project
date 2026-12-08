import { ok } from "@/lib/http";
import { searchMedicines, searchPharmacies } from "@/modules/medicines/service";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return ok({ medicines: [], pharmacies: [] });
  const [medicines, pharmacies] = await Promise.all([searchMedicines(q, 6), searchPharmacies(q, 3)]);
  return ok({ medicines, pharmacies });
}
