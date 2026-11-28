// DealLens price maths: every figure on a card is derived here from the two
// prices in lens-data.js, so a discount can never disagree with its prices.

export function dollars(amount) {
  return "$" + amount.toFixed(2).replace(/\.00$/, "");
}

export function dollarsFull(amount) {
  return "$" + amount.toFixed(2);
}

export function savingOf(deal) {
  return round2(deal.usual - deal.sale);
}

export function pctOff(deal) {
  if (deal.usual <= 0) return 0;
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function round2(value) {
  return Math.round(value * 100) / 100;
}

// A single "how good is this" number for the Best-deal sort: the discount
// share counts most, then the dollars saved, so a 60%-off $100 item beats a
// 20%-off $2,000 item, but a huge saving still lifts a deal.
export function dealScore(deal) {
  const pct = pctOff(deal);
  const save = savingOf(deal);
  return pct * 100 + Math.min(save, 500);
}

export function refLabel(deal) {
  if (deal.ref === "was") return "was-price";
  if (deal.ref === "comp") return "comp. value";
  return "list price";
}

export function verdictLabel(verdict) {
  if (verdict === "new-low") return "NEW LOW";
  if (verdict === "strong") return "STRONG PRICE";
  return "ROUTINE SALE";
}

export function verdictHint(verdict) {
  if (verdict === "new-low") return "Lowest price seen for this item";
  if (verdict === "strong") return "A genuinely big cut off the reference price";
  return "A small, ordinary cut — check before you buy";
}
