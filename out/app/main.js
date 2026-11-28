// The deal finder: hash routes for the list and one deal each, plus live
// search, category / store / discount filters and sorting. Everything runs
// from the site's own files; the deals are data in data.js.
//
//   #/            the list, with search box and filters
//   #/deal/<id>   one deal
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { deal, list, missing, rows, discountOf, savedOf } from './views.js';

const app = document.getElementById('app');

let state = { q: '', cat: '', store: '', disc: 0, sort: 'best', newLows: false, hideRoutine: false };

const verdictRank = { 'NEW LOW': 0, 'STRONG PRICE': 1, 'ROUTINE SALE': 2, 'INFLATED': 3 };

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (discountOf(d) < state.disc) return false;
    if (state.newLows && d.verdict !== 'NEW LOW') return false;
    if (state.hideRoutine && (d.verdict === 'ROUTINE SALE' || d.verdict === 'INFLATED')) return false;
    if (q && !(d.title + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  if (state.sort === 'pct') shown.sort((a, b) => discountOf(b) - discountOf(a));
  else if (state.sort === 'price') shown.sort((a, b) => a.price - b.price);
  else if (state.sort === 'best') shown.sort((a, b) => (verdictRank[a.verdict] - verdictRank[b.verdict]) || (savedOf(b) - savedOf(a)));
  else shown.sort((a, b) => savedOf(b) - savedOf(a));
  return shown;
}

function bindToolbar() {
  const q = app.querySelector('#q');
  const cat = app.querySelector('#cat');
  const store = app.querySelector('#store');
  const disc = app.querySelector('#disc');
  const sort = app.querySelector('#sort');
  const grid = app.querySelector('.grid');
  const count = app.querySelector('#count');
  const newLows = app.querySelector('#newlows');
  const hideRoutine = app.querySelector('#hideroutine');
  const pills = app.querySelector('#pills');
  const syncPills = () => {
    pills.querySelectorAll('.pill').forEach((b) => b.classList.toggle('active', b.dataset.cat === state.cat));
  };
  const refresh = () => {
    state.q = q.value; state.cat = cat.value; state.store = store.value;
    state.disc = Number(disc.value); state.sort = sort.value;
    state.newLows = newLows.checked; state.hideRoutine = hideRoutine.checked;
    const shown = applyFilters();
    grid.innerHTML = rows(shown);
    count.textContent = shown.length;
    syncPills();
  };
  q.addEventListener('input', refresh);
  cat.addEventListener('change', refresh);
  store.addEventListener('change', refresh);
  disc.addEventListener('change', refresh);
  sort.addEventListener('change', refresh);
  newLows.addEventListener('change', refresh);
  hideRoutine.addEventListener('change', refresh);
  pills.addEventListener('click', (e) => {
    const b = e.target.closest('.pill');
    if (!b) return;
    cat.value = b.dataset.cat;
    refresh();
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | TrueLow Friday`;
    app.innerHTML = found ? deal(found) : missing();
  } else {
    document.title = 'TrueLow Friday — real Black Friday deals, checked today';
    app.innerHTML = list(deals, applyFilters(), state.cat);
    bindToolbar();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
