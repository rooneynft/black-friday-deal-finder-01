// Views: the deal list and the single-deal page, as plain HTML strings.
// Every card shows the whole deal at a glance: product, store, sale price,
// usual price, discount, verdict, check time and source, and the store link.

import { deals } from './data.js';

export function discountOf(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function savedOf(d) {
  return d.was - d.price;
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short', timeZone: 'UTC' });
}

function verdictClass(v) {
  if (v === 'NEW LOW') return 'verdict newlow';
  if (v === 'STRONG PRICE') return 'verdict strong';
  if (v === 'INFLATED') return 'verdict inflated';
  return 'verdict routine';
}

function compareLine(d) {
  if (!d.compare || d.compare.length === 0) return '';
  return `<p class="compare">Also at ${d.compare.map((o) => `${o.store} ${money(o.price)}`).join(' · ')}</p>`;
}

function compareTable(d) {
  if (!d.compare || d.compare.length === 0) return '';
  const all = [{ store: d.store, price: d.price, main: true }, ...d.compare.map((o) => ({ store: o.store, price: o.price, main: false }))];
  all.sort((a, b) => a.price - b.price);
  const low = all[0].price;
  const rows = all.map((o) => `<tr><td>${o.store}${o.main ? ' (this deal)' : ''}</td><td>${money(o.price)}</td><td>${o.price === low ? '<span class="best">Lowest</span>' : ''}</td></tr>`).join('\n');
  return `<h3>Price at other stores</h3>
  <table class="compare-table"><thead><tr><th>Store</th><th>Price</th><th></th></tr></thead><tbody>${rows}</tbody></table>
  <p class="compare-note">Same product, checked 28 Nov 2026. Prices move fast — the store page wins.</p>`;
}

export function card(d) {
  const pct = discountOf(d);
  return `<article class="card">
    <div class="card-top"><span class="store">${d.store}</span><span class="${verdictClass(d.verdict)}">${d.verdict}</span></div>
    <h3><a href="#/deal/${d.id}">${d.title}</a></h3>
    <p class="blurb">${d.blurb}</p>
    <div class="prices"><span class="price">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="off">-${pct}%</span></div>
    <p class="save">You save ${money(savedOf(d))}</p>
    <p class="meta">Checked ${checkedLabel(d.checked)} · ${d.source}</p>
    <p class="verdict-note">${d.verdictNote}</p>
    ${compareLine(d)}
    <a class="buy" href="${d.url}" target="_blank" rel="noopener">View at ${d.store} ↗</a>
  </article>`;
}

export function rows(list) {
  if (list.length === 0) return '<p class="empty">No deals match those filters. Clear the search or pick another category.</p>';
  return list.map(card).join('\n');
}

function pillsRow(all, activeCat) {
  const counts = {};
  all.forEach((d) => { counts[d.category] = (counts[d.category] || 0) + 1; });
  const cats = Object.keys(counts).sort();
  const pill = (cat, n) => `<button type="button" class="pill${cat === activeCat ? ' active' : ''}" data-cat="${cat}">${cat} ${n}</button>`;
  return `<div class="pills" id="pills"><button type="button" class="pill${activeCat === '' ? ' active' : ''}" data-cat="">All ${all.length}</button>${cats.map((c) => pill(c, counts[c])).join('')}</div>`;
}

export function list(all, shown, activeCat = '') {
  const totalSaved = all.reduce((s, d) => s + savedOf(d), 0);
  const newLows = all.filter((d) => d.verdict === 'NEW LOW').length;
  const best = Math.max(...all.map(discountOf));
  const compared = all.filter((d) => d.compare && d.compare.length).length;
  const strong = all.filter((d) => d.verdict === 'STRONG PRICE').length;
  const routine = all.filter((d) => d.verdict === 'ROUTINE SALE').length;
  const inflated = all.filter((d) => d.verdict === 'INFLATED').length;
  return `<section class="stats">
    <div><strong>${all.length}</strong><span>deals checked</span></div>
    <div><strong>${newLows}</strong><span>new lows</span></div>
    <div><strong>${money(totalSaved)}</strong><span>total savings</span></div>
    <div><strong>-${best}%</strong><span>biggest cut</span></div>
  </section>
  <section class="toolbar">
    <input id="q" type="search" placeholder="Search deals, stores, products…" aria-label="Search deals">
    <select id="cat" aria-label="Filter by category">
      <option value="">All categories</option>
      <option>Audio</option><option>Laptops</option><option>TVs</option>
      <option>Home</option><option>Smart home</option><option>Gaming</option>
      <option>Kitchen</option><option>Toys</option><option>Cameras</option>
      <option>Wearables</option><option>Monitors</option><option>Tablets</option>
      <option>Phones</option><option>Tools</option>
    </select>
    <select id="store" aria-label="Filter by store">
      <option value="">All stores</option>
      <option>Amazon</option><option>Best Buy</option><option>Target</option><option>Walmart</option>
      <option>Home Depot</option>
    </select>
    <select id="disc" aria-label="Filter by discount">
      <option value="0">Any discount</option>
      <option value="25">25% off or more</option>
      <option value="40">40% off or more</option>
      <option value="50">50% off or more</option>
    </select>
    <select id="sort" aria-label="Sort deals">
      <option value="best">Best deals first</option>
      <option value="save">Biggest saving first</option>
      <option value="pct">Biggest % off first</option>
      <option value="price">Lowest price first</option>
    </select>
  </section>
  ${pillsRow(all, activeCat)}
  <p class="count"><span id="count">${shown.length}</span> of ${all.length} deals · ${newLows} new lows · ${strong} strong · ${routine} routine · ${inflated} inflated · all prices checked 28 Nov 2026 · ${compared} products checked at more than one store <span class="toggles"><label class="toggle"><input type="checkbox" id="newlows"> New lows only</label> <label class="toggle"><input type="checkbox" id="hideroutine"> Hide routine &amp; inflated</label></span></p>
  <div class="grid">${rows(shown)}</div>
  <footer class="foot">Prices were read in deals roundups that name each store; check the store page before you pay — prices move fast on Black Friday. Store links open the product search at that store.</footer>`;
}

export function deal(d) {
  const pct = discountOf(d);
  const others = deals.filter((x) => x.id !== d.id && x.category === d.category).slice(0, 3);
  return `<article class="detail">
    <p class="crumb"><a href="#/">← All deals</a> · ${d.category} · ${d.store}</p>
    <div class="card-top"><span class="store">${d.store}</span><span class="${verdictClass(d.verdict)}">${d.verdict}</span></div>
    <h2>${d.title}</h2>
    <p class="blurb big">${d.blurb}</p>
    <div class="prices big"><span class="price">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="off">-${pct}%</span></div>
    <p class="save big">You save ${money(savedOf(d))} off the usual price.</p>
    <p class="verdict-note big">${d.verdictNote}</p>
    <a class="buy big" href="${d.url}" target="_blank" rel="noopener">View at ${d.store} ↗</a>
    <dl class="facts">
      <div><dt>Checked</dt><dd>${checkedLabel(d.checked)}</dd></div>
      <div><dt>Source</dt><dd>${d.source}</dd></div>
      <div><dt>Store</dt><dd>${d.store}</dd></div>
      <div><dt>Category</dt><dd>${d.category}</dd></div>
    </dl>
    ${compareTable(d)}
    ${others.length ? `<h3>More in ${d.category}</h3><div class="grid">${others.map(card).join('\n')}</div>` : ''}
  </article>`;
}

export function missing() {
  return '<p class="empty">That deal is not on this board. <a href="#/">Back to all deals</a>.</p>';
}
