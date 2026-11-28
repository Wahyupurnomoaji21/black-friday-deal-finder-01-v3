// DealLens bootstrap: wires the toolbar to the filter state, renders the
// list, and routes between the deal list and one deal's detail page.

import { CATEGORIES, DEALS, STORES } from "./lens-data.js";
import { SORTS } from "./lens-filters.js";
import { renderDetail, renderHome, renderList, renderStats, state } from "./lens-render.js";

function fillSelect(select, options) {
  select.replaceChildren(
    ...options.map((option) => {
      const node = document.createElement("option");
      node.value = option;
      node.textContent = option;
      return node;
    }),
  );
}

function fillSortSelect(select) {
  select.replaceChildren(
    ...SORTS.map((sort) => {
      const node = document.createElement("option");
      node.value = sort.id;
      node.textContent = sort.label;
      return node;
    }),
  );
}

function buildToolbar() {
  const search = document.getElementById("search");
  const category = document.getElementById("category");
  const store = document.getElementById("store");
  const minPct = document.getElementById("min-pct");
  const verdict = document.getElementById("verdict");
  const newLows = document.getElementById("new-lows-only");
  const sort = document.getElementById("sort");

  fillSelect(category, CATEGORIES);
  fillSelect(store, STORES);
  fillSortSelect(sort);

  search.addEventListener("input", () => {
    state.query = search.value.trim();
    renderList();
  });
  category.addEventListener("change", () => {
    state.category = category.value;
    renderList();
  });
  store.addEventListener("change", () => {
    state.store = store.value;
    renderList();
  });
  minPct.addEventListener("change", () => {
    state.minPct = Number(minPct.value);
    renderList();
  });
  verdict.addEventListener("change", () => {
    state.verdict = verdict.value;
    renderList();
  });
  newLows.addEventListener("change", () => {
    state.newLowsOnly = newLows.checked;
    renderList();
  });
  sort.addEventListener("change", () => {
    state.sort = sort.value;
    renderList();
  });
  document.getElementById("clear-filters").addEventListener("click", () => {
    search.value = "";
    category.value = "All";
    store.value = "All";
    minPct.value = "0";
    verdict.value = "all";
    newLows.checked = false;
    sort.value = "best";
    Object.assign(state, {
      query: "",
      category: "All",
      store: "All",
      minPct: 0,
      verdict: "all",
      newLowsOnly: false,
      sort: "best",
    });
    renderList();
  });
}

function route() {
  const hash = window.location.hash;
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) {
    const deal = DEALS.find((candidate) => candidate.id === match[1]);
    if (deal) {
      renderDetail(deal);
      return;
    }
  }
  renderHome();
}

buildToolbar();
renderStats();
route();
window.addEventListener("hashchange", route);
