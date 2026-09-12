import { fail } from "@/lib/http";

export function handleRouteError(error: unknown) {
  const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
  if (code === "UNAUTHORIZED") return fail("UNAUTHORIZED", "Please sign in to continue", 401);
  if (code === "FORBIDDEN") return fail("FORBIDDEN", "You do not have permission to do that", 403);
  if (code === "INVALID_PRICE") return fail("INVALID_PRICE", "Price cannot exceed MRP or be negative", 400);
  console.error(error);
  return fail("INTERNAL_ERROR", "Something went wrong. Please try again.", 500);
}
