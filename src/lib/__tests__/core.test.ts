import { describe, expect, it } from "vitest";
import { boundingBox, calculateDistance } from "@/lib/geo";
import { getOpenState } from "@/lib/hours";
import { discountPaise } from "@/lib/money";
import { getFreshness } from "@/lib/freshness";
import { normalizeSearch } from "@/lib/search";

describe("geo", () => {
  it("calculates ~1.1km between nearby nabadwip points", () => {
    const km = calculateDistance(23.4072, 88.3676, 23.4165, 88.3676);
    expect(km).toBeGreaterThan(0.9);
    expect(km).toBeLessThan(1.3);
  });
  it("bounding box contains the center", () => {
    const box = boundingBox(23.4, 88.3, 5);
    expect(box.minLat).toBeLessThan(23.4);
    expect(box.maxLat).toBeGreaterThan(23.4);
  });
});

describe("hours", () => {
  it("handles overnight hours", () => {
    const hours = [{ weekday: 1, openTime: "22:00", closeTime: "02:00", closed: false }];
    const mondayNight = new Date(2026, 8, 14, 23, 30, 0);
    expect(mondayNight.getDay()).toBe(1);
    expect(getOpenState(hours, mondayNight)).not.toBe("CLOSED");
  });
});

describe("money", () => {
  it("does not invent discounts when price exceeds mrp", () => {
    expect(discountPaise(3500, 4000)).toBe(0);
    expect(discountPaise(3500, 3000)).toBe(500);
  });
});

describe("freshness", () => {
  it("marks stale inventory after warning window", () => {
    const now = new Date("2026-09-12T12:00:00Z");
    expect(getFreshness(new Date("2026-09-12T01:00:00Z"), now)).toBe("FRESH");
    expect(getFreshness(new Date("2026-09-10T12:00:00Z"), now)).toBe("WARNING");
    expect(getFreshness(new Date("2026-09-08T12:00:00Z"), now)).toBe("STALE");
  });
});

describe("search", () => {
  it("corrects a common paracetamol typo", () => {
    expect(normalizeSearch("paracitamol")).toBe("paracetamol");
  });
});
