const TYPO: Record<string, string> = {
  paracitamol: "paracetamol",
  paracetemol: "paracetamol",
  cetrizine: "cetirizine",
  azithormycin: "azithromycin",
};

export function normalizeSearch(query: string) {
  const q = query.trim().toLowerCase().replace(/\s+/g, " ");
  return TYPO[q] ?? q;
}

export function medicineSearchText(input: {
  name: string;
  genericName: string;
  brandName?: string | null;
  manufacturerName?: string | null;
  strength?: string | null;
  dosageForm: string;
  sku?: string | null;
  categoryName?: string | null;
}) {
  return [
    input.name,
    input.genericName,
    input.brandName,
    input.manufacturerName,
    input.strength,
    input.dosageForm,
    input.sku,
    input.categoryName,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}
