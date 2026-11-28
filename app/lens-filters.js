// DealLens filters: the toolbar state, and the one function that turns the
// whole deal book plus that state into the visible list. Nothing here touches
// the page; lens-render.js owns the DOM.

import { dealScore, pctOff, savingOf } from "./lens-math.js";
import { DEALS } from "./lens-data.js";

export const SORTS = [
  { id: "best", label: "Best deal first" },
  { id: "pct", label: "Biggest % off" },
  { id: "save", label: "Biggest $ saving" },
  { id: "price-asc", label: "Lowest price" },
  { id: "price-desc", label: "Highest price" },
];

export function freshState() {
  return {
    query: "",
    category: "All",
    store: "All",
    minPct: 0,
    verdict: "all",
    newLowsOnly: false,
    sort: "best",
  };
}

function matchesQuery(deal, query) {
  if (!query) return true;
  const hay = (deal.name + " " + deal.store + " " + deal.cat).toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => hay.includes(word));
}

export function applyFilters(state) {
  const list = DEALS.filter((deal) => {
    if (!matchesQuery(deal, state.query)) return false;
    if (state.category !== "All" && deal.cat !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (state.newLowsOnly && deal.verdict !== "new-low") return false;
    if (state.verdict !== "all" && deal.verdict !== state.verdict) return false;
    if (state.minPct > 0 && pctOff(deal) < state.minPct) return false;
    return true;
  });
  return sortDeals(list, state.sort);
}

export function sortDeals(list, sort) {
  const copy = list.slice();
  if (sort === "best") copy.sort((a, b) => dealScore(b) - dealScore(a));
  else if (sort === "pct") copy.sort((a, b) => pctOff(b) - pctOff(a));
  else if (sort === "save") copy.sort((a, b) => savingOf(b) - savingOf(a));
  else if (sort === "price-asc") copy.sort((a, b) => a.sale - b.sale);
  else if (sort === "price-desc") copy.sort((a, b) => b.sale - a.sale);
  return copy;
}

// The cross-store comparison for one deal: every other deal in the same
// group, cheapest first, so a shopper sees at a glance where to buy it.
export function compareAcrossStores(deal) {
  if (!deal.group) return [];
  return DEALS.filter((other) => other.group === deal.group)
    .slice()
    .sort((a, b) => a.sale - b.sale);
}

export function countNewLows() {
  return DEALS.filter((deal) => deal.verdict === "new-low").length;
}

export function biggestSaving() {
  return DEALS.reduce((best, deal) => Math.max(best, savingOf(deal)), 0);
}
