// DealLens rendering: cards, the detail page and the toolbar, all built from
// the deal book. No network, no templates from outside: plain DOM calls.

import { CHECKED_ON, DEAL_GROUPS, DEALS } from "./lens-data.js";
import {
  dollars,
  dollarsFull,
  pctOff,
  refLabel,
  savingOf,
  verdictHint,
  verdictLabel,
} from "./lens-math.js";
import { applyFilters, biggestSaving, compareAcrossStores, countNewLows, freshState } from "./lens-filters.js";

const grid = document.getElementById("deal-grid");
const countLine = document.getElementById("result-count");
const detail = document.getElementById("deal-detail");
const listView = document.getElementById("list-view");

export const state = freshState();

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function verdictChip(deal) {
  const chip = el("span", "verdict verdict-" + deal.verdict, verdictLabel(deal.verdict));
  chip.title = verdictHint(deal.verdict);
  return chip;
}

function storeBadge(store) {
  return el("span", "store-badge", store);
}

export function dealCard(deal) {
  const card = el("article", "card");
  const top = el("div", "card-top");
  top.append(storeBadge(deal.store), verdictChip(deal));
  card.append(top);

  const name = el("h3", "card-name");
  const link = document.createElement("a");
  link.href = "#/deal/" + deal.id;
  link.textContent = deal.name;
  name.append(link);
  card.append(name);
  card.append(el("p", "card-cat", deal.cat));

  const prices = el("div", "card-prices");
  prices.append(el("span", "sale", dollars(deal.sale)));
  const usual = el("span", "usual");
  usual.append(el("s", null, dollarsFull(deal.usual)));
  usual.append(document.createTextNode(" " + refLabel(deal)));
  prices.append(usual);
  card.append(prices);

  const off = el("div", "card-off");
  off.append(el("span", "pct", pctOff(deal) + "% off"));
  off.append(el("span", "save", "Save " + dollars(savingOf(deal))));
  card.append(off);

  card.append(el("p", "card-proof", deal.proof));

  const meta = el("div", "card-meta");
  meta.append(el("span", null, "Checked " + CHECKED_ON));
  meta.append(el("span", "card-source", "Source: " + deal.source));
  card.append(meta);

  const actions = el("div", "card-actions");
  const buy = document.createElement("a");
  buy.className = "buy-link";
  buy.href = deal.url;
  buy.target = "_blank";
  buy.rel = "noopener";
  buy.textContent = "View at " + deal.store + " ↗";
  actions.append(buy);
  const more = document.createElement("a");
  more.className = "more-link";
  more.href = "#/deal/" + deal.id;
  more.textContent = "Why this is a deal →";
  actions.append(more);
  card.append(actions);
  return card;
}

export function renderList() {
  const list = applyFilters(state);
  grid.replaceChildren(...list.map(dealCard));
  const total = DEALS.length;
  countLine.textContent =
    list.length === total
      ? "Showing all " + total + " checked deals"
      : "Showing " + list.length + " of " + total + " checked deals";
  const active = activeFilterLabels();
  document.getElementById("active-filters").textContent = active.length
    ? "Active: " + active.join(" · ")
    : "";
}

function activeFilterLabels() {
  const labels = [];
  if (state.query) labels.push('Search "' + state.query + '"');
  if (state.category !== "All") labels.push(state.category);
  if (state.store !== "All") labels.push(state.store);
  if (state.minPct > 0) labels.push(state.minPct + "% off or more");
  if (state.verdict !== "all") labels.push(verdictLabel(state.verdict));
  if (state.newLowsOnly) labels.push("New lows only");
  if (state.sort !== "best") labels.push("Sorted: " + state.sort);
  return labels;
}

function comparisonBlock(deal) {
  const others = compareAcrossStores(deal);
  if (others.length < 2) return null;
  const box = el("section", "compare");
  box.append(el("h2", null, "Same product, other stores"));
  const table = document.createElement("table");
  const head = document.createElement("tr");
  ["Store", "Sale price", "Usual", "Off", "Verdict"].forEach((h) => {
    head.append(el("th", null, h));
  });
  table.append(head);
  others.forEach((other) => {
    const row = document.createElement("tr");
    if (other.id === deal.id) row.className = "this-row";
    const storeCell = el("td", null, other.store + (other.id === deal.id ? " (this one)" : ""));
    row.append(storeCell);
    row.append(el("td", null, dollars(other.sale)));
    row.append(el("td", null, dollarsFull(other.usual)));
    row.append(el("td", null, pctOff(other) + "%"));
    row.append(el("td", null, verdictLabel(other.verdict)));
    table.append(row);
  });
  box.append(table);
  const cheapest = others[0];
  box.append(
    el(
      "p",
      "compare-note",
      cheapest.id === deal.id
        ? "This store has the lowest price for " + DEAL_GROUPS[deal.group] + "."
        : "Cheapest: " + cheapest.store + " at " + dollars(cheapest.sale) + " — " +
          dollars(cheapest.sale - deal.sale) + " less than here.",
    ),
  );
  return box;
}

export function renderDetail(deal) {
  listView.hidden = true;
  detail.hidden = false;
  detail.replaceChildren();
  const back = document.createElement("a");
  back.className = "back-link";
  back.href = "#/";
  back.textContent = "← All deals";
  detail.append(back);

  const head = el("div", "detail-head");
  head.append(storeBadge(deal.store), verdictChip(deal));
  head.append(el("h2", "detail-name", deal.name));
  head.append(el("p", "detail-cat", deal.cat + " · " + deal.source));
  detail.append(head);

  const prices = el("div", "detail-prices");
  prices.append(el("div", "detail-sale", dollars(deal.sale)));
  const usualLine = el("p", "detail-usual");
  usualLine.append(el("s", null, dollarsFull(deal.usual)));
  usualLine.append(document.createTextNode(" (" + refLabel(deal) + ")"));
  prices.append(usualLine);
  prices.append(
    el("p", "detail-off", pctOff(deal) + "% off — you save " + dollars(savingOf(deal))),
  );
  detail.append(prices);

  const why = el("section", "detail-why");
  why.append(el("h2", null, "Why this is a deal"));
  why.append(el("p", null, deal.proof));
  why.append(el("p", null, verdictHint(deal.verdict) + "."));
  detail.append(why);

  const check = el("section", "detail-check");
  check.append(el("h2", null, "How it was checked"));
  const list = document.createElement("ul");
  [
    "Price read on " + CHECKED_ON + " from the source named above.",
    "Sale price " + dollars(deal.sale) + " against a " + refLabel(deal) + " of " + dollarsFull(deal.usual) + ".",
    deal.ref === "comp"
      ? "The usual price is Best Buy's comp. value — a reference number, not proof the item ever sold for that much."
      : "The usual price is the " + (deal.ref === "was" ? "store's own was-price" : "maker's list price") + ".",
    "Discount checked by maths: " + pctOff(deal) + "% off, saving " + dollars(savingOf(deal)) + ".",
  ].forEach((line) => list.append(el("li", null, line)));
  check.append(list);
  detail.append(check);

  const compare = comparisonBlock(deal);
  if (compare) detail.append(compare);

  const buy = document.createElement("a");
  buy.className = "buy-link big";
  buy.href = deal.url;
  buy.target = "_blank";
  buy.rel = "noopener";
  buy.textContent = "View at " + deal.store + " ↗";
  detail.append(buy);
  window.scrollTo(0, 0);
}

export function renderHome() {
  detail.hidden = true;
  listView.hidden = false;
  renderList();
}

export function renderStats() {
  document.getElementById("stat-deals").textContent = String(DEALS.length);
  document.getElementById("stat-newlows").textContent = String(countNewLows());
  document.getElementById("stat-stores").textContent = String(
    new Set(DEALS.map((deal) => deal.store)).size,
  );
  document.getElementById("stat-save").textContent = dollars(biggestSaving());
}
