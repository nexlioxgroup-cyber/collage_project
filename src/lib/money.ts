export function rupeesToPaise(rupees: number) {
  return Math.round(rupees * 100);
}

export function paiseToRupees(paise: number) {
  return paise / 100;
}

export function formatInr(paise: number) {
  const rupees = paiseToRupees(paise);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(rupees);
}

export function discountPaise(mrpPaise: number, pricePaise: number) {
  if (mrpPaise <= 0 || pricePaise < 0 || pricePaise > mrpPaise) return 0;
  return mrpPaise - pricePaise;
}
