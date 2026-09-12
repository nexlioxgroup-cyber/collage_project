import { searchMedicines } from "@/modules/medicines/service";
import { fail, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  if (q.trim().length < 2) return fail("QUERY_TOO_SHORT", "Type at least 2 characters.", 400);
  const medicines = await searchMedicines(q, 15);
  const session = await getSession();
  if (session) {
    await prisma.searchHistory.create({ data: { userId: session.id, query: q } }).catch(() => undefined);
  } else {
    await prisma.searchHistory.create({ data: { query: q } }).catch(() => undefined);
  }
  return ok({ medicines });
}
