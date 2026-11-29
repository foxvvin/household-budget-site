// HomeLedger main: routing and state. The site is a hash-routed static app —
// every page is a link, every control works, nothing fetches from the
// network. The visitor's own edits live in localStorage under one key and
// never touch the example month in data.js.

import { CATEGORIES, MONEY, categoryVerdict } from './data.js';
import {
  liveNumbers, viewDashboard, viewPlanner, viewExpenses, viewGoals,
  viewBills, viewGuides, viewGuide, viewNotFound,
} from './views.js';

const KEY = 'homeledger-v1';
const app = document.getElementById('app');

function defaultState() {
  return { income: null, planned: {}, addedTxns: [], paidBills: [], goalExtra: {} };
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    return { ...defaultState(), ...s, planned: s.planned || {}, goalExtra: s.goalExtra || {} };
  } catch {
    return defaultState();
  }
}

function saveState() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: edits last for the visit */ }
}

let state = loadState();

const NAV = [
  ['#/', 'Dashboard'],
  ['#/planner', 'Planner'],
  ['#/expenses', 'Expenses'],
  ['#/goals', 'Goals'],
  ['#/bills', 'Bills'],
  ['#/guides', 'Guides'],
];

function navHtml(active) {
  return NAV.map(([href, label]) => `<a href="${href}" ${href === active ? 'aria-current="page"' : ''}>${label}</a>`).join('');
}

function route() {
  const hash = location.hash || '#/';
  const [pathPart, queryPart] = hash.slice(2).split('?');
  const path = '/' + (pathPart || '');
  const q = new URLSearchParams(queryPart || '');
  const segments = path.split('/').filter(Boolean);

  let html;
  let active = '#/';
  if (segments.length === 0) { html = viewDashboard(state); }
  else if (segments[0] === 'planner') { html = viewPlanner(state); active = '#/planner'; }
  else if (segments[0] === 'expenses') { html = viewExpenses(state, q.get('category') || '', q.get('q') || ''); active = '#/expenses'; }
  else if (segments[0] === 'goals') { html = viewGoals(state); active = '#/goals'; }
  else if (segments[0] === 'bills') { html = viewBills(state); active = '#/bills'; }
  else if (segments[0] === 'guides') { html = viewGuides(); active = '#/guides'; }
  else if (segments[0] === 'guide' && segments[1]) { html = viewGuide(segments[1]); active = '#/guides'; }
  else { html = viewNotFound(); }

  app.innerHTML = html;
  document.querySelectorAll('header nav a').forEach((a) => {
    if (a.getAttribute('href') === active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  wire(path, segments);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function refreshTotals() {
  const n = liveNumbers(state);
  const plannedEl = document.getElementById('planned-total');
  if (plannedEl) plannedEl.textContent = MONEY(n.plannedTotal);
  const unEl = document.getElementById('unassigned-total');
  if (unEl) unEl.textContent = MONEY(Math.abs(n.unassigned));
  const noteEl = document.getElementById('unassigned-note');
  if (noteEl) {
    noteEl.textContent = n.unassigned < 0
      ? 'The plan spends more than the pay — trim a category.'
      : n.unassigned === 0 ? 'Zero-based: every dollar has a job.' : 'Assign it to savings or a goal, or leave it as buffer.';
  }
  n.cats.forEach((c) => {
    const v = document.querySelector(`[data-plan-verdict="${c.id}"]`);
    if (v) v.textContent = categoryVerdict(c).label;
  });
}

function wire(path, segments) {
  // Planner: sliders and number fields stay in sync and update the totals.
  document.querySelectorAll('[data-plan-range]').forEach((range) => {
    range.addEventListener('input', () => {
      const id = range.dataset.planRange;
      const input = document.querySelector(`[data-plan-input="${id}"]`);
      if (input) input.value = range.value;
      state.planned[id] = Number(range.value);
      refreshTotals();
    });
  });
  document.querySelectorAll('[data-plan-input]').forEach((input) => {
    input.addEventListener('input', () => {
      const id = input.dataset.planInput;
      const range = document.querySelector(`[data-plan-range="${id}"]`);
      if (range) range.value = input.value || 0;
      state.planned[id] = Number(input.value) || 0;
      refreshTotals();
    });
  });
  const incomeInput = document.getElementById('income-input');
  if (incomeInput) {
    incomeInput.addEventListener('input', () => {
      state.income = Number(incomeInput.value) || 0;
      refreshTotals();
    });
  }
  const saveBtn = document.getElementById('save-plan');
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      saveState();
      document.getElementById('plan-saved').textContent = 'Saved on this device ✓';
    });
  }
  const resetBtn = document.getElementById('reset-plan');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.planned = {};
      state.income = null;
      saveState();
      route();
    });
  }

  // Expenses: add a transaction, filter by category or search, delete yours.
  const addForm = document.getElementById('add-txn');
  if (addForm) {
    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(addForm);
      const amount = Number(fd.get('amount'));
      if (!amount || amount <= 0) return;
      state.addedTxns.push({
        key: 'u' + Date.now(),
        date: String(fd.get('date') || '2026-11-28'),
        merchant: String(fd.get('merchant')).trim(),
        category: String(fd.get('category')),
        amount,
        note: 'Added by you',
        userAdded: true,
      });
      saveState();
      route();
    });
  }
  const filterCat = document.getElementById('filter-cat');
  if (filterCat) {
    filterCat.addEventListener('change', () => {
      const q = document.getElementById('filter-q');
      const params = new URLSearchParams();
      if (filterCat.value) params.set('category', filterCat.value);
      if (q && q.value) params.set('q', q.value);
      location.hash = '#/expenses' + (params.toString() ? '?' + params.toString() : '');
    });
  }
  const filterQ = document.getElementById('filter-q');
  if (filterQ) {
    filterQ.addEventListener('input', () => {
      const params = new URLSearchParams();
      if (filterCat && filterCat.value) params.set('category', filterCat.value);
      if (filterQ.value) params.set('q', filterQ.value);
      history.replaceState(null, '', '#/expenses' + (params.toString() ? '?' + params.toString() : ''));
      route();
    });
  }
  document.querySelectorAll('[data-delete-txn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.addedTxns = state.addedTxns.filter((t) => t.key !== btn.dataset.deleteTxn);
      saveState();
      route();
    });
  });

  // Goals: add money to a pot.
  document.querySelectorAll('.goal-add').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = Number(new FormData(form).get('amount'));
      if (!amount || amount <= 0) return;
      const id = form.dataset.goal;
      state.goalExtra[id] = (state.goalExtra[id] ?? 0) + amount;
      saveState();
      route();
    });
  });

  // Bills: mark paid / unpaid.
  document.querySelectorAll('[data-toggle-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleBill;
      state.paidBills = state.paidBills.includes(id)
        ? state.paidBills.filter((x) => x !== id)
        : [...state.paidBills, id];
      saveState();
      route();
    });
  });
}

document.querySelector('header nav').innerHTML = navHtml('#/');
window.addEventListener('hashchange', route);
route();
