# black-friday-deal-finder-01-v3

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Wahyupurnomoaji21/black-friday-deal-finder-01-v3/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Wahyupurnomoaji21/black-friday-deal-finder-01-v3/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**DealLens** — a Black Friday deal finder with 98 real deals, each price-checked on 28 Nov 2026 (Black Friday / Cyber Monday weekend) at its store or in a deals roundup that names the store. Every deal shows the product, store, store link, sale price, usual price, discount and check time, plus an honest verdict — NEW LOW, STRONG PRICE or ROUTINE SALE — with the evidence behind it, including which reference the usual price is (was-price, list price, or comp. value). Search and filter by category, store, discount and verdict; sort by best deal, biggest % off, biggest $ saving or price. A detail page per deal shows the full price check and, where the same product is sold at two stores, a side-by-side comparison.

## Run it

```sh
cd app && python3 -m http.server 8080
# open http://localhost:8080
```

No build step, no network: the site is static files under `app/` (`index.html`, `lens.css`, `lens-app.js`, `lens-math.js`, `lens-filters.js`, `lens-render.js`, `lens-data.js`). `main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How the deals were checked

Every price was read on 28 Nov 2026, on the store's own product page (Best Buy, Target) or in a deals roundup that names the store (9to5Toys, BeeBulletin, Hunt4Freebies, Owners Inc., TradingView, NewsUnc — each deal names its source). "Usual price" is the store's own reference — its "was" price, the manufacturer's list price, or its "comp. value" where the store shows one; the evidence on each deal says which one it is, because a comp. value is not proof the item ever sold for that much. Discounts are computed from the two prices, never typed in by hand. No product, price or link is listed that no store or roundup showed when checked.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
