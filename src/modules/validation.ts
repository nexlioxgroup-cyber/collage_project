import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().min(2).max(80),
    email: z.string().email(),
    phone: z.string().min(8).max(20),
    password: z.string().min(8).max(72),
    confirmPassword: z.string().min(8),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const pharmacyRegisterSchema = z.object({
  ownerName: z.string().min(2).max(80),
  email: z.string().email(),
  phone: z.string().min(8).max(20),
  password: z.string().min(8).max(72),
  pharmacyName: z.string().min(2).max(120),
  description: z.string().max(2000).optional(),
  pharmacyPhone: z.string().min(8).max(20),
  pharmacyEmail: z.string().email(),
  address: z.string().min(4),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().min(4).max(12),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  locationConfirmed: z.literal(true),
  openingTime: z.string().regex(/^\d{2}:\d{2}$/),
  closingTime: z.string().regex(/^\d{2}:\d{2}$/),
  workingDays: z.array(z.number().int().min(0).max(6)).min(1),
  licenseNumber: z.string().optional(),
  pharmacyType: z.enum(["RETAIL", "HOSPITAL", "CHAIN", "CLINIC", "OTHER"]).default("RETAIL"),
});

export const inventorySchema = z.object({
  pharmacyId: z.string().min(1),
  medicineId: z.string().min(1),
  price: z.number().nonnegative(),
  mrp: z.number().nonnegative(),
  stockQuantity: z.number().int().min(0),
  availability: z.enum(["IN_STOCK", "LIMITED", "OUT_OF_STOCK"]),
});

export const inventoryPatchSchema = z.object({
  price: z.number().nonnegative().optional(),
  mrp: z.number().nonnegative().optional(),
  stockQuantity: z.number().int().min(0).optional(),
  availability: z.enum(["IN_STOCK", "LIMITED", "OUT_OF_STOCK"]).optional(),
  disabled: z.boolean().optional(),
});

export const requestSchema = z.object({
  pharmacyId: z.string(),
  medicineId: z.string(),
  quantity: z.number().int().min(1).max(99),
  note: z.string().max(500).optional(),
});

export const reviewSchema = z.object({
  pharmacyId: z.string(),
  rating: z.number().int().min(1).max(5),
  body: z.string().max(2000).optional(),
});
