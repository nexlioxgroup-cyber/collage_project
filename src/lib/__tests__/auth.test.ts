import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword, signSession, readSessionToken } from "@/lib/auth";

describe("auth", () => {
  it("hashes and verifies passwords", async () => {
    const hash = await hashPassword("DevPassword123!");
    expect(hash).not.toContain("DevPassword123!");
    expect(await verifyPassword("DevPassword123!", hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);
  });

  it("round-trips a session jwt", async () => {
    const token = await signSession({
      id: "user_1",
      email: "customer@example.com",
      name: "Aisha",
      role: "CUSTOMER",
    });
    const session = await readSessionToken(token);
    expect(session?.role).toBe("CUSTOMER");
    expect(session?.id).toBe("user_1");
  });

  it("rejects a forged token", async () => {
    expect(await readSessionToken("not-a-jwt")).toBeNull();
  });
});
