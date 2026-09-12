import { requireUser } from "@/lib/auth";
import { handleRouteError } from "@/lib/errors";
import { fail, ok, parseJson } from "@/lib/http";
import { geocodeAddress, reverseGeocode } from "@/lib/maps/geocode";
import { z } from "zod";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  if (q.trim().length < 3) return fail("QUERY_TOO_SHORT", "Enter a more specific location.", 400);
  const results = await geocodeAddress(q);
  return ok({ results });
}

export async function POST(request: Request) {
  try {
    await requireUser();
    const parsed = z.object({ lat: z.number(), lng: z.number() }).safeParse(await parseJson(request));
    if (!parsed.success) return fail("VALIDATION_ERROR", "Invalid coordinates.", 422);
    const result = await reverseGeocode(parsed.data.lat, parsed.data.lng);
    return ok({ result });
  } catch (e) {
    return handleRouteError(e);
  }
}
