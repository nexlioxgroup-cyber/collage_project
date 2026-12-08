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
  keywords?: string[];
  mrp?: number;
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
  { name: "Pan 40", genericName: "Pantoprazole", brandName: "Pan", manufacturerName: "Alkem", strength: "40 mg", dosageForm: "Tablet", packSize: "15s", category: "Gastro", mrp: 145 },
  { name: "Rantac 150", genericName: "Ranitidine", brandName: "Rantac", manufacturerName: "JB Chemicals", strength: "150 mg", dosageForm: "Tablet", packSize: "20s", category: "Gastro", mrp: 42 },
  { name: "Digene Gel", genericName: "Antacid", brandName: "Digene", manufacturerName: "Abbott", dosageForm: "Gel", packSize: "200 ml", category: "Gastro", mrp: 135 },
  { name: "Gelusil Syrup", genericName: "Antacid", brandName: "Gelusil", manufacturerName: "Pfizer", dosageForm: "Syrup", packSize: "180 ml", category: "Gastro", mrp: 118 },
  { name: "Sinarest", genericName: "Paracetamol + Chlorpheniramine", brandName: "Sinarest", manufacturerName: "Centaur", dosageForm: "Tablet", packSize: "10s", category: "Cough & Cold", mrp: 55 },
  { name: "Vicks Vaporub", genericName: "Camphor + Menthol", brandName: "Vicks", manufacturerName: "P&G", dosageForm: "Ointment", packSize: "25 g", category: "Cough & Cold", mrp: 95 },
  { name: "Alex Cough Syrup", genericName: "Dextromethorphan + Chlorpheniramine", brandName: "Alex", manufacturerName: "Glenmark", dosageForm: "Syrup", packSize: "100 ml", category: "Cough & Cold", mrp: 115 },
  { name: "Foracort 200", genericName: "Formoterol + Budesonide", brandName: "Foracort", manufacturerName: "Cipla", strength: "200 mcg", dosageForm: "Inhaler", category: "Respiratory", prescriptionRequired: true, mrp: 480 },
  { name: "Montair 10", genericName: "Montelukast", brandName: "Montair", manufacturerName: "Cipla", strength: "10 mg", dosageForm: "Tablet", category: "Respiratory", prescriptionRequired: true, mrp: 210 },
  { name: "Avil 25", genericName: "Pheniramine", brandName: "Avil", manufacturerName: "Sanofi", strength: "25 mg", dosageForm: "Tablet", category: "Allergy", mrp: 38 },
  { name: "Cetzine", genericName: "Cetirizine", brandName: "Cetzine", manufacturerName: "GSK", strength: "10 mg", dosageForm: "Tablet", category: "Allergy", mrp: 30 },
  { name: "Taxim-O 200", genericName: "Cefixime", brandName: "Taxim-O", manufacturerName: "Alkem", strength: "200 mg", dosageForm: "Tablet", category: "Antibiotics", prescriptionRequired: true, mrp: 210 },
  { name: "Mox 500", genericName: "Amoxicillin", brandName: "Mox", manufacturerName: "Ranbaxy", strength: "500 mg", dosageForm: "Capsule", category: "Antibiotics", prescriptionRequired: true, mrp: 95 },
  { name: "Levofloxacin 500mg", genericName: "Levofloxacin", brandName: "Generic", manufacturerName: "Cipla", strength: "500 mg", dosageForm: "Tablet", category: "Antibiotics", prescriptionRequired: true, mrp: 85 },
  { name: "Metoprolol 25mg", genericName: "Metoprolol", brandName: "Generic", manufacturerName: "AstraZeneca", strength: "25 mg", dosageForm: "Tablet", category: "Cardiac", prescriptionRequired: true, mrp: 70 },
  { name: "Rosuvastatin 10mg", genericName: "Rosuvastatin", brandName: "Generic", manufacturerName: "Sun Pharma", strength: "10 mg", dosageForm: "Tablet", category: "Cardiac", prescriptionRequired: true, mrp: 120 },
  { name: "Telma AM", genericName: "Telmisartan + Amlodipine", brandName: "Telma AM", manufacturerName: "Glenmark", strength: "40/5 mg", dosageForm: "Tablet", category: "Cardiac", prescriptionRequired: true, mrp: 190 },
  { name: "Januvia 100", genericName: "Sitagliptin", brandName: "Januvia", manufacturerName: "MSD", strength: "100 mg", dosageForm: "Tablet", category: "Diabetes", prescriptionRequired: true, mrp: 420 },
  { name: "Zincovit", genericName: "Multivitamin + Zinc", brandName: "Zincovit", manufacturerName: "Apex", dosageForm: "Tablet", packSize: "15s", category: "Vitamins", mrp: 105 },
  { name: "Neurobion Forte", genericName: "Vitamin B Complex", brandName: "Neurobion", manufacturerName: "Merck", dosageForm: "Tablet", packSize: "30s", category: "Vitamins", mrp: 65 },
  { name: "Uprise D3 1000", genericName: "Cholecalciferol", brandName: "Uprise D3", manufacturerName: "Alkem", strength: "1000 IU", dosageForm: "Tablet", packSize: "30s", category: "Vitamins", mrp: 140 },
  { name: "Savlon Antiseptic", genericName: "Chlorhexidine + Cetrimide", brandName: "Savlon", manufacturerName: "ITC", dosageForm: "Liquid", packSize: "200 ml", category: "OTC", mrp: 98 },
  { name: "Soframycin Cream", genericName: "Framycetin", brandName: "Soframycin", manufacturerName: "Sanofi", dosageForm: "Cream", packSize: "20 g", category: "Dermatology", mrp: 88 },
  { name: "Candid Powder", genericName: "Clotrimazole", brandName: "Candid", manufacturerName: "Glenmark", dosageForm: "Powder", packSize: "100 g", category: "Dermatology", mrp: 120 },
  { name: "Refresh Tears", genericName: "Carboxymethylcellulose", brandName: "Refresh", manufacturerName: "Allergan", dosageForm: "Eye Drops", packSize: "10 ml", category: "Eye & Ear", mrp: 135 },
  { name: "Otrivin Nasal Drops", genericName: "Xylometazoline", brandName: "Otrivin", manufacturerName: "GSK", dosageForm: "Drops", packSize: "10 ml", category: "Eye & Ear", mrp: 92 },
  { name: "BP Monitor", genericName: "Blood Pressure Monitor", brandName: "Omron", manufacturerName: "Omron", dosageForm: "Device", category: "Devices", mrp: 1850 },
  { name: "Pulse Oximeter", genericName: "Pulse Oximeter", brandName: "Dr Trust", manufacturerName: "Dr Trust", dosageForm: "Device", category: "Devices", mrp: 950 },
  { name: "Saridon", genericName: "Paracetamol + Propyphenazone + Caffeine", brandName: "Saridon", manufacturerName: "Bayer", dosageForm: "Tablet", packSize: "10s", category: "Pain Relief", mrp: 45 },
  { name: "Zerodol SP", genericName: "Aceclofenac + Paracetamol + Serratiopeptidase", brandName: "Zerodol", manufacturerName: "Ipca", dosageForm: "Tablet", packSize: "10s", category: "Pain Relief", prescriptionRequired: true, mrp: 130 },
  { name: "Disprin", genericName: "Aspirin", brandName: "Disprin", manufacturerName: "Reckitt", strength: "350 mg", dosageForm: "Tablet", packSize: "10s", category: "Pain Relief", mrp: 18 },
  { name: "Betadine Ointment", genericName: "Povidone Iodine", brandName: "Betadine", manufacturerName: "Win-Medicare", dosageForm: "Ointment", packSize: "20 g", category: "First Aid", mrp: 110 },
  { name: "Cotton Roll", genericName: "Absorbent Cotton", brandName: "Generic", manufacturerName: "Sterile", dosageForm: "Device", packSize: "100 g", category: "First Aid", mrp: 65 },
  { name: "Volini Spray", genericName: "Diclofenac + Methyl Salicylate", brandName: "Volini", manufacturerName: "Sun Pharma", dosageForm: "Spray", packSize: "60 g", category: "Pain Relief", mrp: 265 },
  { name: "Eno Fruit Salt", genericName: "Antacid", brandName: "Eno", manufacturerName: "GSK", dosageForm: "Powder", packSize: "100 g", category: "Gastro", mrp: 78 },
  { name: "Burnol Cream", genericName: "Povidone Iodine", brandName: "Burnol", manufacturerName: "Dr Morepen", dosageForm: "Cream", packSize: "20 g", category: "First Aid", mrp: 55 },
];

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  "Pain Relief": ["pain", "fever", "headache", "body ache", "inflammation", "analgesic", "temperature"],
  Allergy: ["allergy", "sneezing", "runny nose", "itching", "antihistamine"],
  Antibiotics: ["infection", "bacterial", "antibiotic", "throat infection"],
  Diabetes: ["diabetes", "sugar", "blood sugar", "glucose"],
  Cardiac: ["heart", "blood pressure", "bp", "cholesterol", "hypertension"],
  Gastro: ["acidity", "gas", "stomach", "vomiting", "diarrhea", "dehydration", "indigestion"],
  "Cough & Cold": ["cough", "cold", "sneezing", "throat", "congestion", "flu"],
  Respiratory: ["asthma", "breathing", "inhaler", "wheezing", "lungs"],
  Vitamins: ["vitamin", "supplement", "deficiency", "energy", "immunity"],
  Endocrine: ["thyroid", "hormone", "metabolism"],
  OTC: ["first aid", "antiseptic", "bandage", "wound care"],
  Devices: ["device", "monitor", "test", "measurement", "thermometer"],
  Dermatology: ["skin", "rash", "cream", "fungal", "infection", "ointment"],
  "Eye & Ear": ["eye", "ear", "drops", "dry eyes", "congestion"],
  "First Aid": ["first aid", "burn", "wound", "cut", "antiseptic", "bandage"],
};

const PRICE_BY_GENERIC: Record<string, number> = {
  Paracetamol: 32,
  Cetirizine: 28,
  Fexofenadine: 145,
  "Montelukast + Levocetirizine": 210,
  Azithromycin: 95,
  Amoxicillin: 85,
  "Amoxicillin + Clavulanate": 225,
  Ciprofloxacin: 65,
  Metformin: 48,
  Glimepiride: 78,
  Amlodipine: 55,
  Telmisartan: 120,
  Atorvastatin: 110,
  Aspirin: 24,
  Pantoprazole: 120,
  Omeprazole: 65,
  Domperidone: 58,
  "Oral Rehydration Salts": 22,
  Ondansetron: 45,
  Dextromethorphan: 105,
  "Dextromethorphan + Phenylephrine": 110,
  Salbutamol: 165,
  Budesonide: 320,
  "Ascorbic Acid": 42,
  Cholecalciferol: 130,
  "Vitamin B Complex": 62,
  "Calcium Carbonate + Vitamin D3": 135,
  "Ferrous Sulphate + Folic Acid": 118,
  Ibuprofen: 40,
  "Mefenamic Acid + Dicyclomine": 88,
  Diclofenac: 95,
  "Ibuprofen + Paracetamol": 48,
  Levothyroxine: 92,
  "Povidone Iodine": 85,
  Chloroxylenol: 95,
  "Adhesive Bandage": 45,
  Thermometer: 180,
  "Glucose Test Strips": 620,
  Loperamide: 38,
  Ranitidine: 42,
  Levocetirizine: 45,
  Naproxen: 55,
  Hydrocortisone: 68,
  Clotrimazole: 78,
  Mupirocin: 105,
  "Sodium Chloride": 80,
  Antacid: 110,
  "Paracetamol + Chlorpheniramine": 55,
  "Camphor + Menthol": 95,
  "Dextromethorphan + Chlorpheniramine": 115,
  "Formoterol + Budesonide": 480,
  Montelukast: 210,
  Pheniramine: 38,
  Cefixime: 210,
  Levofloxacin: 85,
  Metoprolol: 70,
  Rosuvastatin: 120,
  "Telmisartan + Amlodipine": 190,
  Sitagliptin: 420,
  "Multivitamin + Zinc": 105,
  "Chlorhexidine + Cetrimide": 98,
  Framycetin: 88,
  Carboxymethylcellulose: 135,
  Xylometazoline: 92,
  "Blood Pressure Monitor": 1850,
  "Pulse Oximeter": 950,
  "Paracetamol + Propyphenazone + Caffeine": 45,
  "Aceclofenac + Paracetamol + Serratiopeptidase": 130,
  "Absorbent Cotton": 65,
  "Diclofenac + Methyl Salicylate": 265,
};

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

  const medicineRows: Array<{ id: string; name: string; genericName: string }> = [];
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
        searchText: medicineSearchText({
          ...m,
          categoryName: m.category,
          keywords: [...(m.keywords ?? []), ...(CATEGORY_KEYWORDS[m.category] ?? [])],
        }),
      },
    });
    medicineRows.push(created);
  }

  const dolo = medicineRows.find((m) => m.name === "Dolo 650")!;
  const byName = (name: string) => medicineRows.find((m) => m.name === name);
  const altPairs: Array<[string, string]> = [
    ["Dolo 650", "Paracetamol 500"],
    ["Crocin Advance", "Paracetamol 500"],
    ["Calpol 650", "Dolo 650"],
    ["Saridon", "Dolo 650"],
    ["Azee 500", "Azithromycin 500mg"],
    ["Metformin 500mg", "Glycomet 500"],
    ["Pantocid 40", "Pantoprazole 40mg"],
    ["Pan 40", "Pantoprazole 40mg"],
    ["Pantoprazole 40mg", "Omeprazole 20mg"],
    ["Cetirizine 10mg", "Okacet"],
    ["Cetirizine 10mg", "Cetzine"],
    ["Levocetirizine 5mg", "Cetirizine 10mg"],
    ["Montair LC", "Levocetirizine 5mg"],
    ["Amoxicillin 500mg", "Mox 500"],
    ["Augmentin 625", "Amoxicillin 500mg"],
    ["Vitamin D3 60K", "Uprise D3 1000"],
    ["Thyronorm 50", "Thyroxine 25mcg"],
    ["Combiflam", "Ibuprofen 400mg"],
    ["Ranitidine 150mg", "Rantac 150"],
    ["Clotrimazole Cream", "Candid Powder"],
    ["Diclofenac Gel", "Volini Spray"],
    ["Atorvastatin 10mg", "Rosuvastatin 10mg"],
    ["Amlodipine 5mg", "Telma 40"],
  ];
  for (const [from, to] of altPairs) {
    const a = byName(from);
    const b = byName(to);
    if (a && b) {
      await prisma.medicineAlternative.create({ data: { medicineId: a.id, alternativeId: b.id } });
    }
  }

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

    const subset = medicineRows.filter((_, i) => (i + index) % 8 !== 0);
    for (const med of subset) {
      const seedMed = MEDICINES.find((s) => s.name === med.name);
      const mrp = seedMed?.mrp ?? PRICE_BY_GENERIC[med.genericName] ?? 45;
      const hash = iHash(med.id + pharmacy.id);
      const discount = 0.84 + (hash % 13) / 100;
      const price = Math.max(1, Math.round(mrp * discount));
      const stock = hash % 38;
      const availability: AvailabilityStatus = stock === 0 ? "OUT_OF_STOCK" : stock < 6 ? "LIMITED" : "IN_STOCK";
      const item = await prisma.pharmacyMedicine.create({
        data: {
          pharmacyId: pharmacy.id,
          medicineId: med.id,
          pricePaise: rupeesToPaise(price),
          mrpPaise: rupeesToPaise(mrp),
          stockQuantity: stock,
          availability,
          updatedAt: new Date(Date.now() - (hash % 72) * 3600_000),
        },
      });
      await prisma.medicinePriceHistory.create({
        data: {
          pharmacyMedicineId: item.id,
          oldPricePaise: rupeesToPaise(Math.round(price * 1.04)),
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
