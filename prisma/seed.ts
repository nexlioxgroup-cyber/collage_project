import { PrismaClient, AvailabilityStatus, PharmacyType } from "@prisma/client";
import bcrypt from "bcryptjs";
import { medicineSearchText } from "../src/lib/search";
import { slugify } from "../src/lib/slug";
import { rupeesToPaise } from "../src/lib/money";

const prisma = new PrismaClient();
const PASSWORD = "DevPassword123!";

type MedSeed = {
  name: string;
  genericName: string;
  brandName?: string;
  manufacturerName?: string;
  strength?: string;
  dosageForm: string;
  packSize?: string;
  category: string;
  prescriptionRequired?: boolean;
};

const MEDICINES: MedSeed[] = [
  { name: "Dolo 650", genericName: "Paracetamol", brandName: "Dolo", manufacturerName: "Micro Labs", strength: "650 mg", dosageForm: "Tablet", packSize: "15s", category: "Pain Relief" },
  { name: "Paracetamol 500", genericName: "Paracetamol", brandName: "Generic", manufacturerName: "Cipla", strength: "500 mg", dosageForm: "Tablet", packSize: "10s", category: "Pain Relief" },
  { name: "Crocin Advance", genericName: "Paracetamol", brandName: "Crocin", manufacturerName: "GSK", strength: "500 mg", dosageForm: "Tablet", category: "Pain Relief" },
  { name: "Calpol 650", genericName: "Paracetamol", brandName: "Calpol", manufacturerName: "GSK", strength: "650 mg", dosageForm: "Tablet", category: "Pain Relief" },
  { name: "Cetirizine 10mg", genericName: "Cetirizine", brandName: "Generic", manufacturerName: "Dr Reddy's", strength: "10 mg", dosageForm: "Tablet", category: "Allergy" },
  { name: "Okacet", genericName: "Cetirizine", brandName: "Okacet", manufacturerName: "Cipla", strength: "10 mg", dosageForm: "Tablet", category: "Allergy" },
  { name: "Allegra 120", genericName: "Fexofenadine", brandName: "Allegra", manufacturerName: "Sanofi", strength: "120 mg", dosageForm: "Tablet", category: "Allergy" },
  { name: "Montair LC", genericName: "Montelukast + Levocetirizine", brandName: "Montair LC", manufacturerName: "Cipla", strength: "10/5 mg", dosageForm: "Tablet", category: "Allergy" },
  { name: "Azithromycin 500mg", genericName: "Azithromycin", brandName: "Generic", manufacturerName: "Cipla", strength: "500 mg", dosageForm: "Tablet", category: "Antibiotics", prescriptionRequired: true },
  { name: "Azee 500", genericName: "Azithromycin", brandName: "Azee", manufacturerName: "Cipla", strength: "500 mg", dosageForm: "Tablet", category: "Antibiotics", prescriptionRequired: true },
  { name: "Amoxicillin 500mg", genericName: "Amoxicillin", brandName: "Generic", manufacturerName: "Sun Pharma", strength: "500 mg", dosageForm: "Capsule", category: "Antibiotics", prescriptionRequired: true },
  { name: "Augmentin 625", genericName: "Amoxicillin + Clavulanate", brandName: "Augmentin", manufacturerName: "GSK", strength: "625 mg", dosageForm: "Tablet", category: "Antibiotics", prescriptionRequired: true },
  { name: "Ciprofloxacin 500mg", genericName: "Ciprofloxacin", brandName: "Generic", manufacturerName: "Cipla", strength: "500 mg", dosageForm: "Tablet", category: "Antibiotics", prescriptionRequired: true },
  { name: "Metformin 500mg", genericName: "Metformin", brandName: "Generic", manufacturerName: "USV", strength: "500 mg", dosageForm: "Tablet", category: "Diabetes", prescriptionRequired: true },
  { name: "Glycomet 500", genericName: "Metformin", brandName: "Glycomet", manufacturerName: "USV", strength: "500 mg", dosageForm: "Tablet", category: "Diabetes", prescriptionRequired: true },
  { name: "Glimepiride 1mg", genericName: "Glimepiride", brandName: "Generic", manufacturerName: "Sanofi", strength: "1 mg", dosageForm: "Tablet", category: "Diabetes", prescriptionRequired: true },
  { name: "Amlodipine 5mg", genericName: "Amlodipine", brandName: "Generic", manufacturerName: "Pfizer", strength: "5 mg", dosageForm: "Tablet", category: "Cardiac", prescriptionRequired: true },
  { name: "Telma 40", genericName: "Telmisartan", brandName: "Telma", manufacturerName: "Glenmark", strength: "40 mg", dosageForm: "Tablet", category: "Cardiac", prescriptionRequired: true },
  { name: "Atorvastatin 10mg", genericName: "Atorvastatin", brandName: "Generic", manufacturerName: "Sun Pharma", strength: "10 mg", dosageForm: "Tablet", category: "Cardiac", prescriptionRequired: true },
  { name: "Ecosprin 75", genericName: "Aspirin", brandName: "Ecosprin", manufacturerName: "USV", strength: "75 mg", dosageForm: "Tablet", category: "Cardiac", prescriptionRequired: true },
  { name: "Pantoprazole 40mg", genericName: "Pantoprazole", brandName: "Generic", manufacturerName: "Alkem", strength: "40 mg", dosageForm: "Tablet", category: "Gastro" },
  { name: "Pantocid 40", genericName: "Pantoprazole", brandName: "Pantocid", manufacturerName: "Sun Pharma", strength: "40 mg", dosageForm: "Tablet", category: "Gastro" },
  { name: "Omeprazole 20mg", genericName: "Omeprazole", brandName: "Generic", manufacturerName: "Dr Reddy's", strength: "20 mg", dosageForm: "Capsule", category: "Gastro" },
  { name: "Domperidone 10mg", genericName: "Domperidone", brandName: "Generic", manufacturerName: "Janssen", strength: "10 mg", dosageForm: "Tablet", category: "Gastro" },
  { name: "ORS Sachet", genericName: "Oral Rehydration Salts", brandName: "Electral", manufacturerName: "FDC", dosageForm: "Sachet", packSize: "21.8 g", category: "Gastro" },
  { name: "Ondansetron 4mg", genericName: "Ondansetron", brandName: "Generic", manufacturerName: "Cipla", strength: "4 mg", dosageForm: "Tablet", category: "Gastro", prescriptionRequired: true },
  { name: "Dextromethorphan Syrup", genericName: "Dextromethorphan", brandName: "Benadryl", manufacturerName: "J&J", dosageForm: "Syrup", packSize: "100 ml", category: "Cough & Cold" },
  { name: "Cough Syrup DM", genericName: "Dextromethorphan + Phenylephrine", brandName: "Generic", manufacturerName: "Abbott", dosageForm: "Syrup", category: "Cough & Cold" },
  { name: "Asthalin Inhaler", genericName: "Salbutamol", brandName: "Asthalin", manufacturerName: "Cipla", strength: "100 mcg", dosageForm: "Inhaler", category: "Respiratory", prescriptionRequired: true },
  { name: "Budecort Inhaler", genericName: "Budesonide", brandName: "Budecort", manufacturerName: "Cipla", strength: "200 mcg", dosageForm: "Inhaler", category: "Respiratory", prescriptionRequired: true },
  { name: "Vitamin C 500mg", genericName: "Ascorbic Acid", brandName: "Limcee", manufacturerName: "Abbott", strength: "500 mg", dosageForm: "Tablet", category: "Vitamins" },
  { name: "Vitamin D3 60K", genericName: "Cholecalciferol", brandName: "Uprise D3", manufacturerName: "Alkem", strength: "60000 IU", dosageForm: "Capsule", category: "Vitamins" },
  { name: "B-Complex", genericName: "Vitamin B Complex", brandName: "Becosules", manufacturerName: "Pfizer", dosageForm: "Capsule", category: "Vitamins" },
  { name: "Calcium + D3", genericName: "Calcium Carbonate + Vitamin D3", brandName: "Shelcal", manufacturerName: "Torrent", dosageForm: "Tablet", category: "Vitamins" },
  { name: "Iron Folic Acid", genericName: "Ferrous Sulphate + Folic Acid", brandName: "Orofer XT", manufacturerName: "Emcure", dosageForm: "Tablet", category: "Vitamins" },
  { name: "Ibuprofen 400mg", genericName: "Ibuprofen", brandName: "Brufen", manufacturerName: "Abbott", strength: "400 mg", dosageForm: "Tablet", category: "Pain Relief" },
  { name: "Meftal Spas", genericName: "Mefenamic Acid + Dicyclomine", brandName: "Meftal Spas", manufacturerName: "Blue Cross", dosageForm: "Tablet", category: "Pain Relief" },
  { name: "Diclofenac Gel", genericName: "Diclofenac", brandName: "Volini", manufacturerName: "Ranbaxy", dosageForm: "Gel", packSize: "30 g", category: "Pain Relief" },
  { name: "Combiflam", genericName: "Ibuprofen + Paracetamol", brandName: "Combiflam", manufacturerName: "Sanofi", dosageForm: "Tablet", category: "Pain Relief" },
  { name: "Thyronorm 50", genericName: "Levothyroxine", brandName: "Thyronorm", manufacturerName: "Abbott", strength: "50 mcg", dosageForm: "Tablet", category: "Endocrine", prescriptionRequired: true },
  { name: "Thyroxine 25mcg", genericName: "Levothyroxine", brandName: "Generic", manufacturerName: "GSK", strength: "25 mcg", dosageForm: "Tablet", category: "Endocrine", prescriptionRequired: true },
  { name: "Betadine Gargle", genericName: "Povidone Iodine", brandName: "Betadine", manufacturerName: "Win-Medicare", dosageForm: "Gargle", packSize: "100 ml", category: "OTC" },
  { name: "Dettol Antiseptic", genericName: "Chloroxylenol", brandName: "Dettol", manufacturerName: "Reckitt", dosageForm: "Liquid", packSize: "125 ml", category: "OTC" },
  { name: "Band-Aid Pack", genericName: "Adhesive Bandage", brandName: "Band-Aid", manufacturerName: "J&J", dosageForm: "Device", category: "OTC" },
  { name: "Digital Thermometer", genericName: "Thermometer", brandName: "Omron", manufacturerName: "Omron", dosageForm: "Device", category: "Devices" },
  { name: "Glucometer Strips", genericName: "Glucose Test Strips", brandName: "Accu-Chek", manufacturerName: "Roche", packSize: "50s", dosageForm: "Device", category: "Devices" },
  { name: "ORS Orange", genericName: "Oral Rehydration Salts", brandName: "ORSL", manufacturerName: "Dabur", dosageForm: "Sachet", category: "Gastro" },
  { name: "Loperamide 2mg", genericName: "Loperamide", brandName: "Imodium", manufacturerName: "J&J", strength: "2 mg", dosageForm: "Capsule", category: "Gastro" },
  { name: "Ranitidine 150mg", genericName: "Ranitidine", brandName: "Generic", manufacturerName: "GSK", strength: "150 mg", dosageForm: "Tablet", category: "Gastro" },
  { name: "Levocetirizine 5mg", genericName: "Levocetirizine", brandName: "Xyzal", manufacturerName: "UCB", strength: "5 mg", dosageForm: "Tablet", category: "Allergy" },
  { name: "Naproxen 250mg", genericName: "Naproxen", brandName: "Naprosyn", manufacturerName: "RPG", strength: "250 mg", dosageForm: "Tablet", category: "Pain Relief" },
  { name: "Hydrocortisone Cream", genericName: "Hydrocortisone", brandName: "Generic", manufacturerName: "GSK", dosageForm: "Cream", packSize: "15 g", category: "Dermatology" },
  { name: "Clotrimazole Cream", genericName: "Clotrimazole", brandName: "Candid", manufacturerName: "Glenmark", dosageForm: "Cream", packSize: "20 g", category: "Dermatology" },
  { name: "Mupirocin Ointment", genericName: "Mupirocin", brandName: "T-Bact", manufacturerName: "GSK", dosageForm: "Ointment", packSize: "5 g", category: "Dermatology", prescriptionRequired: true },
  { name: "Saline Nasal Spray", genericName: "Sodium Chloride", brandName: "Nasivion-S", manufacturerName: "Merck", dosageForm: "Spray", category: "Cough & Cold" },
];

const PHARMACIES: Array<{
  name: string;
  city: string;
  address: string;
  pincode: string;
  lat: number;
  lng: number;
  type: PharmacyType;
  rating: number;
}> = [
  { name: "Nabadwip Care Pharmacy", city: "Nabadwip", address: "Station Road, Nabadwip", pincode: "741302", lat: 23.4068, lng: 88.3669, type: "RETAIL", rating: 4.7 },
  { name: "Ganga Medical Store", city: "Nabadwip", address: "Poramatala, Nabadwip", pincode: "741302", lat: 23.4102, lng: 88.3701, type: "RETAIL", rating: 4.5 },
  { name: "Sri Chaitanya Pharmacy", city: "Nabadwip", address: "Mayapur Road, Nabadwip", pincode: "741302", lat: 23.4019, lng: 88.3724, type: "RETAIL", rating: 4.6 },
  { name: "Town Hall Chemist", city: "Nabadwip", address: "Town Hall More, Nabadwip", pincode: "741302", lat: 23.4088, lng: 88.3612, type: "RETAIL", rating: 4.3 },
  { name: "Mayapur Wellness", city: "Mayapur", address: "ISKCON Complex, Mayapur", pincode: "741313", lat: 23.4245, lng: 88.3921, type: "RETAIL", rating: 4.8 },
  { name: "Krishnanagar MedPlus", city: "Krishnanagar", address: "RN Tagore Road, Krishnanagar", pincode: "741101", lat: 23.4011, lng: 88.4902, type: "CHAIN", rating: 4.4 },
  { name: "Nadia Hospital Pharmacy", city: "Krishnanagar", address: "District Hospital Campus", pincode: "741101", lat: 23.4055, lng: 88.486, type: "HOSPITAL", rating: 4.2 },
  { name: "Howrah Relief Chemists", city: "Howrah", address: "GT Road, Howrah", pincode: "711101", lat: 22.5958, lng: 88.2636, type: "RETAIL", rating: 4.1 },
  { name: "Salt Lake Apollo Desk", city: "Kolkata", address: "Sector V, Salt Lake", pincode: "700091", lat: 22.576, lng: 88.433, type: "CHAIN", rating: 4.6 },
  { name: "Park Street Health Mart", city: "Kolkata", address: "Park Street, Kolkata", pincode: "700016", lat: 22.5535, lng: 88.3516, type: "RETAIL", rating: 4.4 },
  { name: "Esplanade Night Pharmacy", city: "Kolkata", address: "Esplanade, Kolkata", pincode: "700069", lat: 22.5646, lng: 88.351, type: "RETAIL", rating: 4.0 },
  { name: "New Town Family Chemist", city: "Kolkata", address: "Action Area I, New Town", pincode: "700156", lat: 22.623, lng: 88.451, type: "RETAIL", rating: 4.5 },
];

async function main() {
  await prisma.adminAction.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.searchHistory.deleteMany();
  await prisma.favoriteMedicine.deleteMany();
  await prisma.favoritePharmacy.deleteMany();
  await prisma.review.deleteMany();
  await prisma.refund.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.delivery.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.medicineRequest.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.medicinePriceHistory.deleteMany();
  await prisma.pharmacyMedicine.deleteMany();
  await prisma.medicineAlternative.deleteMany();
  await prisma.medicine.deleteMany();
  await prisma.category.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.manufacturer.deleteMany();
  await prisma.pharmacyOperatingHour.deleteMany();
  await prisma.pharmacyVerification.deleteMany();
  await prisma.pharmacyStaff.deleteMany();
  await prisma.pharmacy.deleteMany();
  await prisma.customerAddress.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.emailVerificationToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.systemSetting.deleteMany();

  await prisma.$executeRawUnsafe(`CREATE EXTENSION IF NOT EXISTS pg_trgm;`);

  const passwordHash = await bcrypt.hash(PASSWORD, 12);

  const admin = await prisma.user.create({
    data: {
      email: "admin@example.com",
      name: "Platform Admin",
      phone: "9000000001",
      role: "ADMIN",
      passwordHash,
      emailVerifiedAt: new Date(),
    },
  });
  const customer = await prisma.user.create({
    data: {
      email: "customer@example.com",
      name: "Aisha Rahman",
      phone: "9000000002",
      role: "CUSTOMER",
      passwordHash,
      emailVerifiedAt: new Date(),
    },
  });
  const owner = await prisma.user.create({
    data: {
      email: "pharmacy@example.com",
      name: "Ravi Ghosh",
      phone: "9000000003",
      role: "PHARMACY_OWNER",
      passwordHash,
      emailVerifiedAt: new Date(),
    },
  });

  await prisma.customerAddress.create({
    data: {
      userId: customer.id,
      label: "Home",
      line1: "College Road",
      city: "Nabadwip",
      state: "West Bengal",
      pincode: "741302",
      latitude: 23.4072,
      longitude: 88.3676,
      isDefault: true,
    },
  });

  const categories = [...new Set(MEDICINES.map((m) => m.category))];
  const categoryRows = await Promise.all(
    categories.map((name) =>
      prisma.category.create({ data: { name, slug: slugify(name) } }),
    ),
  );
  const catMap = Object.fromEntries(categoryRows.map((c) => [c.name, c.id]));

  const medicineRows = [];
  for (const m of MEDICINES) {
    const created = await prisma.medicine.create({
      data: {
        name: m.name,
        slug: slugify(m.name),
        genericName: m.genericName,
        brandName: m.brandName,
        manufacturerName: m.manufacturerName,
        strength: m.strength,
        dosageForm: m.dosageForm,
        packSize: m.packSize,
        prescriptionRequired: Boolean(m.prescriptionRequired),
        categoryId: catMap[m.category],
        searchText: medicineSearchText({ ...m, categoryName: m.category }),
      },
    });
    medicineRows.push(created);
  }

  const dolo = medicineRows.find((m) => m.name === "Dolo 650")!;
  const para = medicineRows.find((m) => m.name === "Paracetamol 500")!;
  await prisma.medicineAlternative.create({ data: { medicineId: dolo.id, alternativeId: para.id } });

  for (const [index, p] of PHARMACIES.entries()) {
    const slug = slugify(p.name);
    const pharmacy = await prisma.pharmacy.create({
      data: {
        slug,
        name: p.name,
        description: `Licensed ${p.type.toLowerCase()} pharmacy serving ${p.city}. Demo listing for MediFind.`,
        phone: `98300${String(10000 + index).slice(-5)}`,
        email: `${slug}@demo.medifind.test`,
        address: p.address,
        city: p.city,
        state: "West Bengal",
        pincode: p.pincode,
        latitude: p.lat,
        longitude: p.lng,
        type: p.type,
        licenseNumber: `WB-PH-${1000 + index}`,
        status: index === PHARMACIES.length - 1 ? "PENDING_VERIFICATION" : "VERIFIED",
        ratingAverage: p.rating,
        ratingCount: 8 + index,
        hours: {
          create: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
            weekday,
            openTime: weekday === 0 ? "10:00" : "08:30",
            closeTime: weekday === 0 ? "20:00" : index % 4 === 0 ? "23:00" : "21:30",
            closed: false,
          })),
        },
        verifications: {
          create: {
            status: index === PHARMACIES.length - 1 ? "PENDING_VERIFICATION" : "VERIFIED",
            adminId: admin.id,
            reason: index === PHARMACIES.length - 1 ? "Awaiting documents" : "Seed verified",
          },
        },
      },
    });

    if (index === 0) {
      await prisma.pharmacyStaff.create({
        data: {
          pharmacyId: pharmacy.id,
          userId: owner.id,
          staffRole: "OWNER",
          permissions: ["VIEW_INVENTORY", "EDIT_INVENTORY", "VIEW_REQUESTS", "MANAGE_REQUESTS", "VIEW_ORDERS", "MANAGE_ORDERS"],
          acceptedAt: new Date(),
        },
      });
    } else {
      const extraOwner = await prisma.user.create({
        data: {
          email: `owner-${index}@example.com`,
          name: `${p.name} Owner`,
          phone: `91000000${String(10 + index)}`,
          role: "PHARMACY_OWNER",
          passwordHash,
          emailVerifiedAt: new Date(),
        },
      });
      await prisma.pharmacyStaff.create({
        data: {
          pharmacyId: pharmacy.id,
          userId: extraOwner.id,
          staffRole: "OWNER",
          permissions: ["VIEW_INVENTORY", "EDIT_INVENTORY", "VIEW_REQUESTS", "MANAGE_REQUESTS", "VIEW_ORDERS", "MANAGE_ORDERS"],
          acceptedAt: new Date(),
        },
      });
    }

    const subset = medicineRows.filter((_, i) => (i + index) % 3 !== 2);
    for (const med of subset) {
      const base = 18 + ((med.name.length + index) % 40);
      const price = base - (index % 5);
      const stock = (iHash(med.id + pharmacy.id) % 40) + (index === 0 ? 4 : 0);
      const availability: AvailabilityStatus = stock === 0 ? "OUT_OF_STOCK" : stock < 6 ? "LIMITED" : "IN_STOCK";
      const item = await prisma.pharmacyMedicine.create({
        data: {
          pharmacyId: pharmacy.id,
          medicineId: med.id,
          pricePaise: rupeesToPaise(price),
          mrpPaise: rupeesToPaise(price + 3 + (index % 3)),
          stockQuantity: stock,
          availability,
          updatedAt: new Date(Date.now() - (index * 6 + med.name.length) * 3600_000),
        },
      });
      await prisma.medicinePriceHistory.create({
        data: {
          pharmacyMedicineId: item.id,
          oldPricePaise: rupeesToPaise(price - 2),
          newPricePaise: rupeesToPaise(price),
          changedById: owner.id,
        },
      });
    }

    if (pharmacy.status === "VERIFIED" && index < 6) {
      await prisma.review.create({
        data: {
          userId: customer.id,
          pharmacyId: pharmacy.id,
          rating: Math.min(5, Math.round(p.rating)),
          body: "Helpful staff and clear pricing. Demo review.",
          status: "PUBLISHED",
        },
      }).catch(() => undefined);
    }
  }

  const firstPharmacy = await prisma.pharmacy.findFirst({ where: { slug: "nabadwip-care-pharmacy" } });
  if (firstPharmacy) {
    await prisma.medicineRequest.create({
      data: {
        customerId: customer.id,
        pharmacyId: firstPharmacy.id,
        medicineId: dolo.id,
        quantity: 2,
        note: "Need tonight if possible",
        status: "PENDING",
      },
    });
    await prisma.favoritePharmacy.create({ data: { userId: customer.id, pharmacyId: firstPharmacy.id } });
  }
  await prisma.favoriteMedicine.create({ data: { userId: customer.id, medicineId: dolo.id } });
  await prisma.systemSetting.create({
    data: { key: "freshness", value: { freshHours: 24, warningHours: 72 } },
  });
  await prisma.notification.create({
    data: {
      userId: owner.id,
      type: "REQUEST",
      title: "New medicine request",
      body: "Dolo 650 × 2",
    },
  });

  console.log("Seed complete.");
  console.log("Demo logins (password: DevPassword123!):");
  console.log("  admin@example.com");
  console.log("  pharmacy@example.com  (Nabadwip Care Pharmacy)");
  console.log("  customer@example.com");
}

function iHash(value: string) {
  return value.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
