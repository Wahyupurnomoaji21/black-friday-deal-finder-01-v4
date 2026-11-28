# black-friday-deal-finder-01-v4

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Wahyupurnomoaji21/black-friday-deal-finder-01-v4/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Wahyupurnomoaji21/black-friday-deal-finder-01-v4/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**BargainBeacon** — a Black Friday deal finder with **151 real deals at 14 stores, 34 of them new lows**, each price-checked on 28 Nov 2026 (Black Friday / Cyber Monday weekend) at its store or in a deals roundup that names the store. Every deal shows the product, store, store link, sale price, usual price, discount and check time, plus a **visible deal score (0–100)** and an honest verdict — NEW LOW, STRONG PRICE or ROUTINE SALE — with the specific evidence behind it, including which reference the usual price is (store was-price, maker list price, or comp. value). A hero card spotlights the best deal of the weekend (Hisense 98" QD5 TV: $799.99, save $1,700, score 100). Search and filter by category, store, discount and verdict; sort by deal score, biggest $ saving, biggest % off or price. A detail view per deal shows the full price check and, where the same product is sold at several stores, a side-by-side comparison — 7 products are tracked at 2+ stores.

## Run it

```sh
cd app && python3 -m http.server 8080
# open http://localhost:8080
```

No build step, no network: the site is static files under `app/` (`index.html`, `beacon.css`, `beacon.js`, `beacon-data.js`, `beacon-math.js`, `beacon-compare.js`). `main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How the deals were checked

Every price was read on 28 Nov 2026, on the store's own product page (Best Buy, Target) or in a deals roundup that names the store (9to5Toys, The Shortcut, TradingView/Benzinga, PopSci, Yahoo, ComicBook, Bob Vila, NorthJersey, FlashDealFeed, Hunt4Freebies, Owners Inc., BeeBulletin, NewsUnc — each deal names its source). "Usual price" is the store's own reference — its "was" price, the manufacturer's list price, or its "comp. value" where the store shows one; the evidence on each deal says which one it is, because a comp. value is not proof the item ever sold for that much. The deal score is computed from the two prices, never typed in by hand: discount depth + dollars saved + a new-low bonus + an adjustment for what the usual price is. Discounts are computed from the two prices, never typed in by hand. No product, price or link is listed that no store or roundup showed when checked.

## What changed vs v3 (DealLens)

- **151 deals vs 98** (+53), **14 stores vs 10** (new: Lowe's, Newegg, Kate Spade Outlet, Hoka), **34 new lows vs 26**, biggest saving **$1,700 vs $500**.
- New visual identity: bright cream paper, ink-black type, red/orange accents (v3 was dark + gold) — a hero deal, visible score rings on every card, a "New lows" strip, category chips with counts.
- Deal score (0–100) now visible on every card and in the hero, with the formula in `beacon-math.js`.
- Cross-store comparison for 7 products (v3 had 4 groups), with cheapest-store highlighting.
- Prices re-checked 28 Nov against live roundups (The Shortcut, TradingView, PopSci, Bob Vila, ComicBook): e.g. Walmart AirPods Pro 3 corrected to $149 (v3: $179), Pixel Watch 5 corrected to $300, Fire TV Stick 4K to $19.99.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
