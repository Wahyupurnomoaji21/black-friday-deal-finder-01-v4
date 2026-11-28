// BargainBeacon scoring + money helpers (Black Friday Deal Finder v4).
// Every number the site shows is derived here from the two prices in the
// data file — nothing is typed in by hand. A deal's score (0-100) blends
// how deep the cut is, how many dollars it saves, whether it is a new low,
// and what the "usual" price actually is: a store was-price is stronger
// evidence than a maker's list price, and a "comp. value" is the weakest,
// because the item may never have sold for that much.

export function pctOff(price, was) {
  if (!was || was <= 0 || price >= was) return 0;
  return Math.round(((was - price) / was) * 100);
}

export function dollarsSaved(price, was) {
  if (!was || price >= was) return 0;
  return Math.round((was - price) * 100) / 100;
}

export function money(n) {
  const v = Math.round(n * 100) / 100;
  return "$" + v.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

// Score: discount depth (up to ~70 pts) + dollar saving (up to 20) +
// verdict bonus (new low +20, strong +8, routine 0, better elsewhere -10)
// + reference adjustment (was +3, list 0, comp -5). Capped at 100.
export function dealScore(d) {
  const pct = pctOff(d.p, d.w);
  const save = dollarsSaved(d.p, d.w);
  const bonus =
    d.v === "new-low" ? 20 : d.v === "strong" ? 8 : d.v === "better" ? -10 : 0;
  const refAdj = d.r === "was" ? 3 : d.r === "comp" ? -5 : 0;
  const raw = pct + Math.min(save / 10, 20) + bonus + refAdj;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function scoreLabel(score) {
  if (score >= 85) return "Unmissable";
  if (score >= 70) return "Great deal";
  if (score >= 55) return "Good deal";
  if (score >= 40) return "Fair cut";
  return "Weak cut";
}

export function verdictLabel(v) {
  return v === "new-low"
    ? "NEW LOW"
    : v === "strong"
      ? "STRONG PRICE"
      : v === "better"
        ? "CHEAPER ELSEWHERE"
        : "ROUTINE SALE";
}

export function refLabel(r) {
  return r === "was"
    ? "store was-price"
    : r === "list"
      ? "maker list price"
      : "comparable value";
}
