export type NearbyPharmacy = {
  id: string;
  slug: string;
  name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  status: string;
  verified: boolean;
  ratingAverage: number;
  ratingCount: number;
  distanceKm: number;
  openState: string;
  matchingMedicines: number;
  startingPricePaise: number | null;
  phone: string | null;
  inventoryMatch: {
    id: string;
    pricePaise: number;
    mrpPaise: number;
    stockQuantity: number;
    availability: string;
    updatedAt: string;
  } | null;
};

export type MedicineSearchResult = {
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
};

export type MedicineOffer = {
  pharmacyId: string;
  slug: string;
  name: string;
  verified: boolean;
  ratingAverage: number;
  distanceKm: number;
  openState: string;
  pricePaise: number;
  mrpPaise: number;
  savePaise: number;
  availability: string;
  stockQuantity: number;
  updatedAt: string;
  updatedLabel: string;
  freshness: string;
  badges: string[];
};