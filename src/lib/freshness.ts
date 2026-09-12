export type Freshness = "FRESH" | "WARNING" | "STALE";

export type FreshnessConfig = {
  freshHours: number;
  warningHours: number;
};

export const DEFAULT_FRESHNESS: FreshnessConfig = {
  freshHours: 24,
  warningHours: 72,
};

export function getFreshness(updatedAt: Date, now = new Date(), config = DEFAULT_FRESHNESS): Freshness {
  const hours = (now.getTime() - updatedAt.getTime()) / 36e5;
  if (hours < config.freshHours) return "FRESH";
  if (hours < config.warningHours) return "WARNING";
  return "STALE";
}

export function relativeUpdated(updatedAt: Date, now = new Date()) {
  const mins = Math.max(0, Math.round((now.getTime() - updatedAt.getTime()) / 60000));
  if (mins < 1) return "Updated just now";
  if (mins < 60) return `Updated ${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `Updated ${hours} hour${hours === 1 ? "" : "s"} ago`;
  if (hours < 48) return "Updated yesterday";
  const days = Math.round(hours / 24);
  return `Updated ${days} days ago`;
}
