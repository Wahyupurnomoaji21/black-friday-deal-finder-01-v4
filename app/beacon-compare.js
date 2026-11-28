// BargainBeacon cross-store comparison (Black Friday Deal Finder v4).
// The same product is often on sale at several stores at different prices.
// This module groups those listings so the site can show, on each deal's
// detail view, where else the product is sold and which store is cheapest.

import { DEALS, CROSS_STORE } from "./beacon-data.js";
import { dollarsSaved, pctOff } from "./beacon-math.js";

export function compareGroups() {
  const out = [];
  for (const [key, title] of Object.entries(CROSS_STORE)) {
    const rows = DEALS.filter((d) => d.g === key)
      .map((d) => ({
        deal: d,
        pct: pctOff(d.p, d.w),
        save: dollarsSaved(d.p, d.w),
      }))
      .sort((a, b) => a.deal.p - b.deal.p);
    if (rows.length < 2) continue;
    out.push({
      key,
      title,
      rows,
      cheapest: rows[0],
      spread: Math.round((rows[rows.length - 1].deal.p - rows[0].deal.p) * 100) / 100,
    });
  }
  return out.sort((a, b) => b.spread - a.spread);
}

export function groupFor(deal) {
  if (!deal.g) return null;
  return compareGroups().find((g) => g.key === deal.g) ?? null;
}
