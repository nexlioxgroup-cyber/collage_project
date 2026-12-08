const TYPO: Record<string, string> = {
  paracitamol: "paracetamol",
  paracetemol: "paracetamol",
  paracetmol: "paracetamol",
  cetrizine: "cetirizine",
  cetirizin: "cetirizine",
  azithormycin: "azithromycin",
  azithromycine: "azithromycin",
  amoxycillin: "amoxicillin",
  amoxicilin: "amoxicillin",
  metformine: "metformin",
  panto: "pantoprazole",
  pantaprazole: "pantoprazole",
  omeprazol: "omeprazole",
  ibuprofin: "ibuprofen",
  diclofenac: "diclofenac",
  vitc: "vitamin c",
  d3: "vitamin d3",
};

const SYNONYMS: Record<string, string[]> = {
  fever: ["paracetamol", "dolo", "calpol", "crocin"],
  temperature: ["paracetamol", "thermometer"],
  headache: ["paracetamol", "ibuprofen", "combiflam"],
  pain: ["paracetamol", "ibuprofen", "diclofenac", "combiflam", "meftal"],
  bodyache: ["paracetamol", "ibuprofen"],
  cold: ["cetirizine", "levocetirizine", "nasal"],
  cough: ["dextromethorphan", "benadryl", "syrup"],
  allergy: ["cetirizine", "levocetirizine", "fexofenadine", "allegra", "montair"],
  sneezing: ["cetirizine", "levocetirizine"],
  acidity: ["pantoprazole", "omeprazole", "ranitidine", "pantocid"],
  gas: ["pantoprazole", "omeprazole", "domperidone"],
  vomiting: ["ondansetron", "domperidone"],
  diarrhea: ["loperamide", "ors", "electral"],
  dehydration: ["ors", "electral"],
  diabetes: ["metformin", "glimepiride", "glycomet"],
  sugar: ["metformin", "glucometer"],
  bp: ["telmisartan", "amlodipine", "telma"],
  bloodpressure: ["telmisartan", "amlodipine"],
  heart: ["atorvastatin", "aspirin", "ecosprin"],
  cholesterol: ["atorvastatin"],
  thyroid: ["levothyroxine", "thyronorm"],
  vitamin: ["vitamin c", "vitamin d3", "becosules", "shelcal"],
  calcium: ["calcium", "shelcal"],
  iron: ["iron", "orofer"],
  antibiotic: ["azithromycin", "amoxicillin", "ciprofloxacin", "augmentin"],
  infection: ["azithromycin", "amoxicillin", "ciprofloxacin"],
  asthma: ["salbutamol", "asthalin", "budesonide"],
  breathing: ["salbutamol", "asthalin"],
  skin: ["hydrocortisone", "clotrimazole", "mupirocin"],
  rash: ["hydrocortisone", "clotrimazole"],
  burn: ["band-aid", "povidone", "betadine"],
  wound: ["band-aid", "betadine", "mupirocin"],
};

export function normalizeSearch(query: string) {
  const q = query.trim().toLowerCase().replace(/\s+/g, " ");
  return TYPO[q] ?? q;
}

export function expandSearchTerms(query: string) {
  const normalized = normalizeSearch(query);
  const terms = new Set<string>([normalized]);
  for (const token of normalized.split(" ")) {
    for (const synonym of SYNONYMS[token] ?? []) terms.add(synonym);
  }
  for (const [key, synonyms] of Object.entries(SYNONYMS)) {
    if (normalized.includes(key)) synonyms.forEach((s) => terms.add(s));
  }
  return Array.from(terms).filter((t) => t.length >= 2);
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
  keywords?: string[];
  description?: string | null;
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
    input.description,
    ...(input.keywords ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}
