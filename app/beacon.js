// BargainBeacon app (Black Friday Deal Finder v4): search, filters, sort,
// score rings, hero deal, new-low strip, cross-store compare, detail view.
// All state lives in the URL hash so a link (or a screenshot) can open a
// filtered view or one deal's detail: #new-lows, #dept=Audio, #deal=bb-his98.

import { DEALS, DEPARTMENTS, STORES, CHECKED_ON, CHECKED_NOTE } from "./beacon-data.js";
import { compareGroups, groupFor } from "./beacon-compare.js";
import { pctOff, dollarsSaved, money, dealScore, scoreLabel, verdictLabel, refLabel } from "./beacon-math.js";

const $ = (sel) => document.querySelector(sel);
const grid = $("#grid");
const state = { q: "", dept: "All", store: "All", minPct: 0, verdict: "all", sort: "score" };

function enriched(d) {
  return { ...d, pct: pctOff(d.p, d.w), save: dollarsSaved(d.p, d.w), score: dealScore(d) };
}

function applyFilters(list) {
  const q = state.q.trim().toLowerCase();
  return list
    .filter((d) => !q || (d.t + " " + d.s + " " + d.d).toLowerCase().includes(q))
    .filter((d) => state.dept === "All" || d.d === state.dept)
    .filter((d) => state.store === "All" || d.s === state.store)
    .filter((d) => d.pct >= state.minPct)
    .filter((d) => state.verdict === "all" || d.v === state.verdict);
}

function applySort(list) {
  const by = {
    score: (a, b) => b.score - a.score || b.save - a.save,
    save: (a, b) => b.save - a.save,
    pct: (a, b) => b.pct - a.pct,
    low: (a, b) => a.p - b.p,
    high: (a, b) => b.p - a.p,
  };
  return [...list].sort(by[state.sort] ?? by.score);
}

function ring(score) {
  const r = 15.5;
  const c = 2 * Math.PI * r;
  const off = c * (1 - score / 100);
  const cls = score >= 85 ? "s-hot" : score >= 70 ? "s-great" : score >= 55 ? "s-good" : "s-fair";
  return `<span class="ring ${cls}" title="Deal score ${score}/100 — ${scoreLabel(score)}">
    <svg viewBox="0 0 36 36" width="40" height="40" aria-hidden="true">
      <circle cx="18" cy="18" r="${r}" fill="none" stroke="#eee2cf" stroke-width="4"/>
      <circle cx="18" cy="18" r="${r}" fill="none" stroke="currentColor" stroke-width="4"
        stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"
        transform="rotate(-90 18 18)"/>
    </svg><b>${score}</b></span>`;
}

function card(d) {
  const vcls = d.v === "new-low" ? "v-new" : d.v === "strong" ? "v-strong" : d.v === "better" ? "v-better" : "v-routine";
  return `<article class="card" data-k="${d.k}">
    <div class="card-top"><span class="dept">${d.d}</span>${ring(d.score)}</div>
    <h3>${d.t}</h3>
    <p class="shop">${d.s} <span class="ref">· ${refLabel(d.r)}</span></p>
    <p class="prices"><b class="sale">${money(d.p)}</b> <s>${money(d.w)}</s>
      <span class="off">−${d.pct}%</span></p>
    <p class="save-line">Save ${money(d.save)} · ${scoreLabel(d.score)}</p>
    <p class="verdict ${vcls}">${verdictLabel(d.v)}</p>
    <p class="evidence">${d.e}</p>
    <p class="meta">Checked ${CHECKED_ON} · ${d.o}</p>
    <div class="card-actions">
      <a class="go" href="${d.u}" target="_blank" rel="noopener">View at ${d.s} →</a>
      <button class="why" data-k="${d.k}">Why this is a deal</button>
    </div>
  </article>`;
}

function renderHero() {
  const all = DEALS.map(enriched);
  const best = [...all].sort((a, b) => b.score - a.score || b.save - a.save)[0];
  const lows = all.filter((d) => d.v === "new-low");
  const totalSave = all.reduce((s, d) => s + d.save, 0);
  $("#hero").innerHTML = `<div class="hero-copy">
      <p class="eyebrow">🏆 Best deal of the weekend · Deal score ${best.score}/100</p>
      <h2>${best.t}</h2>
      <p class="hero-shop">${best.s} · ${best.d}</p>
      <p class="hero-prices"><b>${money(best.p)}</b> <s>${money(best.w)}</s>
        <span class="off big">−${best.pct}% · save ${money(best.save)}</span></p>
      <p class="hero-evidence">${best.e}</p>
      <p class="hero-meta">Checked ${CHECKED_ON} · ${best.o}</p>
      <div class="hero-actions">
        <a class="go big" href="${best.u}" target="_blank" rel="noopener">View at ${best.s} →</a>
        <button class="why big" data-k="${best.k}">Why this is a deal</button>
      </div>
    </div>
    <div class="hero-ring">${ring(best.score)}<p>${scoreLabel(best.score)}</p></div>`;
  $("#stats").innerHTML = `
    <div class="stat"><b>${all.length}</b><span>checked deals</span></div>
    <div class="stat"><b>${lows.length}</b><span>new lows</span></div>
    <div class="stat"><b>${new Set(all.map((d) => d.s)).size}</b><span>stores</span></div>
    <div class="stat"><b>${money(totalSave)}</b><span>total savings</span></div>
    <div class="stat"><b>${money(Math.max(...all.map((d) => d.save)))}</b><span>biggest saving</span></div>`;
  $("#lows-strip").innerHTML = `<h2>🔥 New lows — ${lows.length} deals at their lowest price ever</h2>
    <div class="strip">${lows.slice(0, 8).map((d) =>
      `<button class="strip-item" data-k="${d.k}"><b>${d.t}</b><span>${d.s} · ${money(d.p)} <s>${money(d.w)}</s> −${d.pct}%</span></button>`).join("")}</div>`;
}

function renderChips() {
  $("#dept-chips").innerHTML = ["All", ...DEPARTMENTS].map((dep) => {
    const n = dep === "All" ? DEALS.length : DEALS.filter((d) => d.d === dep).length;
    return `<button class="chip${state.dept === dep ? " on" : ""}" data-dept="${dep}">${dep} <i>${n}</i></button>`;
  }).join("");
}

function renderGrid() {
  const list = applySort(applyFilters(DEALS.map(enriched)));
  $("#count").textContent = `${list.length} of ${DEALS.length} deals`;
  grid.innerHTML = list.length
    ? list.map(card).join("")
    : `<p class="empty">No deals match those filters. Clear the search or lower the discount bar.</p>`;
}

function renderAll() { renderHero(); renderChips(); renderGrid(); }

function openDetail(k) {
  const raw = DEALS.find((d) => d.k === k);
  if (!raw) return;
  const d = enriched(raw);
  const grp = groupFor(raw);
  const cmp = grp ? `<h4>Same product at other stores</h4>
    <table class="cmp"><tr><th>Store</th><th>Price</th><th>Off</th><th></th></tr>
    ${grp.rows.map((r) => `<tr${r.deal.k === d.k ? ' class="me"' : ""}>
      <td>${r.deal.s}</td><td><b>${money(r.deal.p)}</b></td><td>−${r.pct}%</td>
      <td>${r.deal.k === d.k ? "← this deal" : r.deal.p === grp.cheapest.deal.p ? "★ cheapest" : ""}</td></tr>`).join("")}
    </table>
    <p class="cmp-note">Cheapest is ${grp.cheapest.deal.s} at ${money(grp.cheapest.deal.p)} — spread ${money(grp.spread)} across ${grp.rows.length} stores.</p>` : "";
  $("#detail").innerHTML = `<div class="sheet" role="dialog" aria-label="${d.t}">
      <button class="close" id="close-detail" aria-label="Close">✕</button>
      <p class="dept">${d.d} · ${d.s}</p>
      <h2>${d.t}</h2>
      <p class="prices big"><b class="sale">${money(d.p)}</b> <s>${money(d.w)}</s>
        <span class="off big">−${d.pct}%</span></p>
      <p class="save-line">You save ${money(d.save)} off the ${refLabel(d.r)} of ${money(d.w)}.</p>
      <p>${ring(d.score)} <b>Deal score ${d.score}/100 — ${scoreLabel(d.score)}</b></p>
      <p class="verdict ${d.v === "new-low" ? "v-new" : d.v === "strong" ? "v-strong" : "v-routine"}">${verdictLabel(d.v)}</p>
      <h4>Why this is a deal</h4><p>${d.e}</p>
      <h4>Price check</h4>
      <p>Checked <b>${CHECKED_ON}</b> at ${d.o}. Usual price is the ${refLabel(d.r)}${d.r === "comp" ? " — a reference number, not proof the item ever sold for that much" : ""}.</p>
      ${cmp}
      <a class="go big" href="${d.u}" target="_blank" rel="noopener">View at ${d.s} →</a>
    </div>`;
  $("#detail").classList.add("open");
  $("#close-detail").addEventListener("click", closeDetail);
}

function closeDetail(clearHash = true) {
  $("#detail").classList.remove("open");
  $("#detail").innerHTML = "";
  if (clearHash && location.hash.startsWith("#deal=")) history.replaceState(null, "", location.pathname + location.search);
}

function readHash() {
  closeDetail(false);
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.has("deal")) { openDetail(h.get("deal")); return; }
  if (location.hash === "#new-lows") {
    state.verdict = "new-low";
    syncControls();
    renderAll();
    document.getElementById("grid").scrollIntoView({ behavior: "instant", block: "start" });
    window.scrollTo(0, document.getElementById("grid").offsetTop - 16);
    return;
  }
  if (h.has("dept")) state.dept = h.get("dept");
  if (h.has("store")) state.store = h.get("store");
  if (h.has("q")) { state.q = h.get("q"); $("#q").value = state.q; }
  if (h.has("sort")) state.sort = h.get("sort");
  syncControls();
  renderAll();
}

function syncControls() {
  $("#dept").value = state.dept;
  $("#store").value = state.store;
  $("#minpct").value = state.minPct;
  $("#minpct-out").textContent = state.minPct === 0 ? "any" : state.minPct + "%+";
  $("#verdict").value = state.verdict;
  $("#sort").value = state.sort;
}

function bind() {
  $("#q").addEventListener("input", (e) => { state.q = e.target.value; renderGrid(); });
  $("#dept").addEventListener("change", (e) => { state.dept = e.target.value; renderChips(); renderGrid(); });
  $("#store").addEventListener("change", (e) => { state.store = e.target.value; renderGrid(); });
  $("#minpct").addEventListener("input", (e) => { state.minPct = +e.target.value; syncControls(); renderGrid(); });
  $("#verdict").addEventListener("change", (e) => { state.verdict = e.target.value; renderGrid(); });
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; renderGrid(); });
  $("#dept-chips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-dept]");
    if (!b) return;
    state.dept = b.dataset.dept; $("#dept").value = state.dept; renderChips(); renderGrid();
  });
  document.addEventListener("click", (e) => {
    const w = e.target.closest("[data-k]");
    if (w && (w.classList.contains("why") || w.classList.contains("strip-item"))) {
      location.hash = "#deal=" + w.dataset.k;
    }
  });
  $("#detail").addEventListener("click", (e) => { if (e.target.id === "detail") closeDetail(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDetail(); });
  window.addEventListener("hashchange", readHash);
}

function init() {
  const groups = compareGroups();
  $("#compare-note").textContent = `${groups.length} products tracked at 2+ stores — the detail view shows every store's price side by side.`;
  bind();
  readHash();
}

init();
