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
  return 'verdict routine';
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
    <a class="buy" href="${d.url}" target="_blank" rel="noopener">View at ${d.store} ↗</a>
  </article>`;
}

export function rows(list) {
  if (list.length === 0) return '<p class="empty">No deals match those filters. Clear the search or pick another category.</p>';
  return list.map(card).join('\n');
}

export function list(all, shown) {
  const totalSaved = all.reduce((s, d) => s + savedOf(d), 0);
  const newLows = all.filter((d) => d.verdict === 'NEW LOW').length;
  const best = Math.max(...all.map(discountOf));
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
    </select>
    <select id="store" aria-label="Filter by store">
      <option value="">All stores</option>
      <option>Amazon</option><option>Best Buy</option><option>Target</option><option>Walmart</option>
    </select>
    <select id="disc" aria-label="Filter by discount">
      <option value="0">Any discount</option>
      <option value="25">25% off or more</option>
      <option value="40">40% off or more</option>
      <option value="50">50% off or more</option>
    </select>
    <select id="sort" aria-label="Sort deals">
      <option value="save">Biggest saving first</option>
      <option value="pct">Biggest % off first</option>
      <option value="price">Lowest price first</option>
    </select>
  </section>
  <p class="count"><span id="count">${shown.length}</span> of ${all.length} deals · all prices checked 28 Nov 2026</p>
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
    ${others.length ? `<h3>More in ${d.category}</h3><div class="grid">${others.map(card).join('\n')}</div>` : ''}
  </article>`;
}

export function missing() {
  return '<p class="empty">That deal is not on this board. <a href="#/">Back to all deals</a>.</p>';
}
