export type DayHours = {
  weekday: number;
  openTime: string;
  closeTime: string;
  closed: boolean;
};

function parseMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export type OpenState = "OPEN" | "CLOSED" | "CLOSING_SOON";

export function getOpenState(hours: DayHours[], now = new Date(), soonMinutes = 45): OpenState {
  const weekday = now.getDay();
  const current = hours.find((h) => h.weekday === weekday);
  if (!current || current.closed) return "CLOSED";

  const nowMin = now.getHours() * 60 + now.getMinutes();
  const open = parseMinutes(current.openTime);
  const close = parseMinutes(current.closeTime);

  const overnight = close <= open;
  const isOpen = overnight ? nowMin >= open || nowMin < close : nowMin >= open && nowMin < close;
  if (!isOpen) return "CLOSED";

  const minutesToClose = overnight
    ? nowMin >= open
      ? 24 * 60 - nowMin + close
      : close - nowMin
    : close - nowMin;

  return minutesToClose <= soonMinutes ? "CLOSING_SOON" : "OPEN";
}

export const DEFAULT_HOURS: DayHours[] = [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
  weekday,
  openTime: weekday === 0 ? "10:00" : "09:00",
  closeTime: weekday === 0 ? "18:00" : "22:00",
  closed: false,
}));
