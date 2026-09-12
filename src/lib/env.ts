export const env = {
  databaseUrl: process.env.DATABASE_URL ?? "",
  authSecret: process.env.AUTH_SECRET ?? "change-me-in-development-min-32-chars-long",
  appUrl: process.env.APP_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  autoVerifyPharmacies: process.env.DEV_AUTO_VERIFY_PHARMACIES === "true",
  geocoderUserAgent: process.env.GEOCODER_USER_AGENT ?? "MediFind/1.0",
};

export function assertServerSecrets() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required");
  }
  if (process.env.NODE_ENV === "production" && (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32)) {
    throw new Error("AUTH_SECRET must be at least 32 characters in production");
  }
}
