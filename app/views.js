// HomeLedger views: every page of the site, rendered from data.js plus the
// visitor's own stored edits (see state.js via main.js). Each view is a
// function of the current state and returns HTML; main.js wires the events.

import { HOUSEHOLD, CATEGORIES, TRANSACTIONS, BILLS, GOALS, GUIDES, categoryVerdict, MONEY, MONEY2 } from './data.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (a, b) => (b <= 0 ? 0 : Math.min(100, Math.round((a / b) * 100)));

export function categoryLabel(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.label : id;
}

// The household's live numbers: planned amounts may be the visitor's edits,
// actuals are the example month's real spending plus anything they added.
export function liveNumbers(state) {
  const cats = CATEGORIES.map((c) => {
    const planned = state.planned[c.id] ?? c.planned;
    const added = state.addedTxns.filter((t) => t.category === c.id).reduce((s, t) => s + t.amount, 0);
    const actual = c.actual + added;
    return { ...c, planned, actual };
  });
  const income = state.income ?? HOUSEHOLD.takeHome;
  const plannedTotal = cats.reduce((s, c) => s + c.planned, 0);
  const actualTotal = cats.reduce((s, c) => s + c.actual, 0);
  const spentExSavings = cats.filter((c) => c.id !== 'savings').reduce((s, c) => s + c.actual, 0);
  const saved = cats.find((c) => c.id === 'savings').actual;
  const needs = cats.filter((c) => c.kind === 'need').reduce((s, c) => s + c.actual, 0);
  const wants = cats.filter((c) => c.kind === 'want').reduce((s, c) => s + c.actual, 0);
  return { cats, income, plannedTotal, actualTotal, spentExSavings, saved, needs, wants, unassigned: income - plannedTotal };
}

function verdictChip(v) {
  return `<span class="chip chip-${v.tone}">${esc(v.label)}</span>`;
}

function categoryRow(c) {
  const v = categoryVerdict(c);
  const w = pct(c.actual, c.planned);
  return `<a class="cat-row" href="#/expenses?category=${c.id}">
    <span class="cat-icon" aria-hidden="true">${c.icon}</span>
    <span class="cat-main">
      <span class="cat-top"><strong>${esc(c.label)}</strong><span>${MONEY2(c.actual)} <em>of ${MONEY(c.planned)}</em></span></span>
      <span class="bar"><span class="bar-fill ${w > 100 ? 'over' : ''}" style="width:${Math.min(w, 100)}%"></span>${w > 100 ? `<span class="bar-over" style="width:${Math.min(w - 100, 30)}%"></span>` : ''}</span>
      <span class="cat-sub">${esc(c.blurb)}</span>
    </span>
    ${verdictChip(v)}
  </a>`;
}

function healthVerdict(n) {
  const over = n.cats.filter((c) => c.actual > c.planned && c.id !== 'savings');
  const overBy = over.reduce((s, c) => s + (c.actual - c.planned), 0);
  const underBy = n.cats.filter((c) => c.actual < c.planned).reduce((s, c) => s + (c.planned - c.actual), 0);
  if (over.length === 0) {
    return { tone: 'good', title: 'On track — every category is inside its plan', body: `November is $${Math.round(underBy)} under plan in total, and the full $${n.cats.find((c) => c.id === 'savings').planned.toLocaleString()} savings transfer went out on payday.` };
  }
  return { tone: 'warn', title: `${over.length} categor${over.length === 1 ? 'y is' : 'ies are'} over plan by $${Math.round(overBy)} in total`, body: `${over.map((c) => `${c.label} (+$${Math.round(c.actual - c.planned)})`).join(', ')} — but $${Math.round(underBy)} saved elsewhere covers it, so the month still ends $${MONEY(n.income - n.actualTotal)} ahead.` };
}

function splitBars(n) {
  const row = (label, amount, targetPct) => {
    const p = Math.round((amount / n.income) * 100);
    return `<div class="split-row"><span>${label}</span><span class="bar"><span class="bar-fill" style="width:${p}%"></span></span><span><strong>${p}%</strong> · ${MONEY(amount)} <em>· rule says ${targetPct}%</em></span></div>`;
  };
  return `<div class="split">
    ${row('Needs', n.needs, 50)}
    ${row('Wants', n.wants, 30)}
    ${row('Savings', n.saved, 20)}
  </div>`;
}

export function viewDashboard(state) {
  const n = liveNumbers(state);
  const h = healthVerdict(n);
  const recent = [...TRANSACTIONS, ...state.addedTxns].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  const upcoming = BILLS.filter((b) => !state.paidBills.includes(b.id)).slice(0, 4);
  return `
  <section class="hero">
    <p class="eyebrow">${esc(HOUSEHOLD.month)} · ${esc(HOUSEHOLD.members)}</p>
    <h1>${esc(HOUSEHOLD.name)}: <span>where the money went</span></h1>
    <p class="lede">${esc(HOUSEHOLD.note)}</p>
    <div class="stat-grid">
      <div class="stat"><span>Take-home pay</span><strong>${MONEY(n.income)}</strong><em>per month</em></div>
      <div class="stat"><span>Spent so far</span><strong>${MONEY(n.spentExSavings)}</strong><em>not counting savings</em></div>
      <div class="stat"><span>Saved</span><strong>${MONEY(n.saved)}</strong><em>${Math.round((n.saved / n.income) * 100)}% of pay</em></div>
      <div class="stat"><span>Left this month</span><strong>${MONEY(n.income - n.actualTotal)}</strong><em>after everything planned</em></div>
    </div>
    <div class="verdict verdict-${h.tone}"><strong>${esc(h.title)}</strong><p>${esc(h.body)}</p></div>
  </section>

  <section class="panel">
    <div class="panel-head"><h2>Budget vs. actual — every category</h2><a class="btn" href="#/planner">Adjust the plan →</a></div>
    <p class="panel-note">Each bar is what the household actually spent against what it planned. The chip says plainly whether the money is behaving — the same honest signal on every category.</p>
    <div class="cat-list">${n.cats.map(categoryRow).join('')}</div>
  </section>

  <section class="two-col">
    <div class="panel">
      <h2>The 50/30/20 split, this month</h2>
      <p class="panel-note">Needs run high in an expensive city — 61% instead of 50% — and the household makes it up by keeping wants small and savings automatic.</p>
      ${splitBars(n)}
      <p><a href="#/guide/fifty-thirty-twenty">How the 50/30/20 rule works →</a></p>
    </div>
    <div class="panel">
      <h2>Coming up: bills to pay</h2>
      <ul class="bill-mini">${upcoming.map((b) => `<li><strong>${esc(b.name)}</strong><span>${MONEY2(b.amount)} · due ${b.due.slice(5)}</span></li>`).join('')}</ul>
      <p><a href="#/bills">All ${BILLS.length} December bills →</a></p>
    </div>
  </section>

  <section class="panel">
    <div class="panel-head"><h2>Latest spending</h2><a class="btn" href="#/expenses">All ${TRANSACTIONS.length + state.addedTxns.length} transactions →</a></div>
    ${txnTable(recent, state, false)}
  </section>

  <section class="panel">
    <div class="panel-head"><h2>Savings goals</h2><a class="btn" href="#/goals">All goals →</a></div>
    <div class="goal-grid">${GOALS.slice(0, 2).map((g) => goalCard(g, state)).join('')}</div>
  </section>`;
}

export function goalCard(g, state) {
  const saved = g.saved + (state.goalExtra[g.id] ?? 0);
  const p = pct(saved, g.target);
  return `<article class="goal">
    <h3>${esc(g.name)}</h3>
    <p class="goal-amount"><strong>${MONEY(saved)}</strong> of ${MONEY(g.target)} <em>· ${p}%</em></p>
    <span class="bar"><span class="bar-fill" style="width:${p}%"></span></span>
    <p>${esc(g.blurb)}</p>
    <p><a href="#/goals">Open goals →</a></p>
  </article>`;
}

export function txnTable(txns, state, allowDelete) {
  if (txns.length === 0) return '<p class="empty">No transactions match. Try clearing the filter.</p>';
  return `<table class="txns"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th>${allowDelete ? '<th></th>' : ''}</tr></thead><tbody>
    ${txns.map((t) => `<tr>
      <td>${t.date.slice(5)}</td>
      <td><strong>${esc(t.merchant)}</strong>${t.note ? `<br><span class="muted">${esc(t.note)}</span>` : ''}</td>
      <td>${esc(categoryLabel(t.category))}</td>
      <td class="num">${MONEY2(t.amount)}</td>
      ${allowDelete ? `<td>${t.userAdded ? `<button class="link-btn" data-delete-txn="${t.key}">Delete</button>` : '<span class="muted">example</span>'}</td>` : ''}
    </tr>`).join('')}
  </tbody></table>`;
}

export function viewPlanner(state) {
  const n = liveNumbers(state);
  const un = n.unassigned;
  return `
  <section class="panel">
    <p class="eyebrow">Planner · ${esc(HOUSEHOLD.month)}</p>
    <h1>Give every dollar a job</h1>
    <p class="lede">Move the sliders or type a number. The totals below update live, and your plan is saved on this device — the example month stays underneath it, so you can always reset.</p>
    <label class="income-line">Monthly take-home pay
      <span class="money-input">$<input id="income-input" type="number" min="0" step="10" value="${n.income}"></span>
    </label>
    <div class="plan-totals">
      <div class="stat"><span>Planned</span><strong id="planned-total">${MONEY(n.plannedTotal)}</strong></div>
      <div class="stat"><span>Income</span><strong>${MONEY(n.income)}</strong></div>
      <div class="stat ${un < 0 ? 'stat-bad' : 'stat-good'}"><span>${un < 0 ? 'Over by' : 'Left to assign'}</span><strong id="unassigned-total">${MONEY(Math.abs(un))}</strong><em id="unassigned-note">${un < 0 ? 'The plan spends more than the pay — trim a category.' : un === 0 ? 'Zero-based: every dollar has a job.' : 'Assign it to savings or a goal, or leave it as buffer.'}</em></div>
    </div>
    <div class="plan-list">
      ${n.cats.map((c) => `<div class="plan-row" data-cat="${c.id}">
        <span class="cat-icon" aria-hidden="true">${c.icon}</span>
        <label>${esc(c.label)} <span class="muted">· spent ${MONEY2(c.actual)}</span>
          <span class="plan-controls">
            <input type="range" min="0" max="${Math.max(2500, c.planned * 1.5)}" step="10" value="${c.planned}" data-plan-range="${c.id}" aria-label="${esc(c.label)} planned amount">
            <span class="money-input">$<input type="number" min="0" step="10" value="${c.planned}" data-plan-input="${c.id}" aria-label="${esc(c.label)} planned amount in dollars"></span>
          </span>
        </label>
        <span class="plan-verdict" data-plan-verdict="${c.id}">${esc(categoryVerdict(c).label)}</span>
      </div>`).join('')}
    </div>
    <div class="plan-actions">
      <button class="btn btn-primary" id="save-plan">Save this plan</button>
      <button class="btn" id="reset-plan">Reset to the example plan</button>
      <span id="plan-saved" class="saved-note" role="status"></span>
    </div>
  </section>

  <section class="panel">
    <h2>What this plan means</h2>
    ${splitBars(n)}
    <p>Needs at ${Math.round((n.cats.filter((c) => c.kind === 'need').reduce((s, c) => s + c.planned, 0) / n.income) * 100)}% of pay, wants at ${Math.round((n.cats.filter((c) => c.kind === 'want').reduce((s, c) => s + c.planned, 0) / n.income) * 100)}%, savings at ${Math.round((n.cats.find((c) => c.id === 'savings').planned / n.income) * 100)}%. The rule is 50/30/20 — close is good enough, and automatic savings matter more than the exact split. <a href="#/guide/fifty-thirty-twenty">Read the guide →</a></p>
  </section>`;
}

export function viewExpenses(state, filterCat, query) {
  const all = [...TRANSACTIONS.map((t) => ({ ...t, userAdded: false })), ...state.addedTxns];
  all.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  let shown = all;
  if (filterCat) shown = shown.filter((t) => t.category === filterCat);
  if (query) shown = shown.filter((t) => (t.merchant + ' ' + (t.note || '')).toLowerCase().includes(query.toLowerCase()));
  const total = shown.reduce((s, t) => s + t.amount, 0);
  return `
  <section class="panel">
    <p class="eyebrow">Expenses · ${esc(HOUSEHOLD.month)}</p>
    <h1>Every dollar out</h1>
    <p class="lede">${TRANSACTIONS.length} real transactions from the example month, plus anything you add. Add your own spending below and the totals, the dashboard bars and the category verdicts all update.</p>
    <form id="add-txn" class="add-form">
      <label>Date <input type="date" name="date" value="2026-11-28" required></label>
      <label>What was it? <input type="text" name="merchant" placeholder="e.g. GreenMart — weekly shop" required></label>
      <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></label>
      <label>Amount <span class="money-input">$<input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></span></label>
      <button class="btn btn-primary" type="submit">Add expense</button>
    </form>
    <div class="filter-row">
      <label>Category
        <select id="filter-cat">
          <option value="">All categories</option>
          ${CATEGORIES.map((c) => `<option value="${c.id}" ${filterCat === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
        </select>
      </label>
      <label>Search <input id="filter-q" type="search" placeholder="Search merchant or note" value="${esc(query || '')}"></label>
      <span class="filter-total">Showing <strong>${shown.length}</strong> transactions · <strong>${MONEY2(total)}</strong></span>
    </div>
    ${txnTable(shown, state, true)}
    <p class="panel-note">Example transactions are marked “example” and stay put so the month always adds up; expenses you add can be deleted.</p>
  </section>`;
}

export function viewGoals(state) {
  return `
  <section class="panel">
    <p class="eyebrow">Savings goals</p>
    <h1>Money with a name on it</h1>
    <p class="lede">Four pots, each with one job. Add money to a goal and its bar moves — contributions are saved on this device, on top of the example household's progress.</p>
    <div class="goal-grid">
      ${GOALS.map((g) => {
        const saved = g.saved + (state.goalExtra[g.id] ?? 0);
        const p = pct(saved, g.target);
        const left = Math.max(0, g.target - saved);
        const monthly = Math.ceil(left / 12);
        return `<article class="goal">
          <h3>${esc(g.name)}</h3>
          <p class="goal-amount"><strong>${MONEY(saved)}</strong> of ${MONEY(g.target)} <em>· ${p}%</em></p>
          <span class="bar"><span class="bar-fill" style="width:${p}%"></span></span>
          <p>${esc(g.blurb)}</p>
          <p class="muted">${left === 0 ? 'Fully funded — well done.' : `${MONEY(left)} to go · about ${MONEY(monthly)} a month finishes it in a year.`}</p>
          <form class="goal-add" data-goal="${g.id}">
            <label>Add to this goal <span class="money-input">$<input type="number" name="amount" min="1" step="5" placeholder="50" required></span></label>
            <button class="btn" type="submit">Add</button>
          </form>
        </article>`;
      }).join('')}
    </div>
  </section>`;
}

export function viewBills(state) {
  const upcoming = BILLS.filter((b) => !state.paidBills.includes(b.id));
  const dueTotal = upcoming.reduce((s, b) => s + b.amount, 0);
  const daysUntil = (d) => Math.round((new Date(d + 'T00:00:00') - new Date('2026-11-29T00:00:00')) / 86400000);
  return `
  <section class="panel">
    <p class="eyebrow">Bills · December 2026</p>
    <h1>Nothing due sneaks up on you</h1>
    <p class="lede">Every recurring bill for December, with its due date. Mark one paid and it moves out of the way; the total below is what is still to come out of the account.</p>
    <div class="stat-grid">
      <div class="stat"><span>Still to pay in December</span><strong>${MONEY2(dueTotal)}</strong><em>across ${upcoming.length} bills</em></div>
      <div class="stat"><span>Already marked paid</span><strong>${state.paidBills.length}</strong><em>of ${BILLS.length} bills</em></div>
      <div class="stat"><span>On autopay</span><strong>${BILLS.filter((b) => b.autopay).length}</strong><em>bills leave automatically</em></div>
    </div>
    <ul class="bill-list">
      ${BILLS.map((b) => {
        const paid = state.paidBills.includes(b.id);
        const d = daysUntil(b.due);
        return `<li class="bill ${paid ? 'bill-paid' : ''}">
          <span class="bill-main"><strong>${esc(b.name)}</strong><span class="muted">${esc(b.repeats)}${b.autopay ? ' · autopay on' : ' · pay manually'}</span></span>
          <span class="bill-amount">${MONEY2(b.amount)}</span>
          <span class="bill-due">${paid ? 'Paid ✓' : d === 0 ? 'Due today' : d === 1 ? 'Due tomorrow' : `Due in ${d} days · Dec ${b.due.slice(8)}`}</span>
          <button class="btn" data-toggle-bill="${b.id}">${paid ? 'Mark unpaid' : 'Mark paid'}</button>
        </li>`;
      }).join('')}
    </ul>
  </section>`;
}

export function viewGuides() {
  return `
  <section class="panel">
    <p class="eyebrow">Guides</p>
    <h1>Budgeting, explained like a neighbour would</h1>
    <p class="lede">Short, specific guides written from this household's own numbers — no jargon, no lectures, just what works and what it saves.</p>
    <div class="guide-list">
      ${GUIDES.map((g) => `<a class="guide-card" href="#/guide/${g.slug}">
        <span class="eyebrow">${g.minutes} min read</span>
        <h2>${esc(g.title)}</h2>
        <p>${esc(g.standfirst)}</p>
        <span class="read-more">Read the guide →</span>
      </a>`).join('')}
    </div>
  </section>`;
}

export function viewGuide(slug) {
  const g = GUIDES.find((x) => x.slug === slug);
  if (!g) return `<section class="panel"><h1>Guide not found</h1><p><a href="#/guides">Back to all guides →</a></p></section>`;
  return `
  <section class="panel article">
    <p><a href="#/guides">← All guides</a></p>
    <p class="eyebrow">${g.minutes} min read</p>
    <h1>${esc(g.title)}</h1>
    <p class="lede">${esc(g.standfirst)}</p>
    ${g.body.map((p) => `<p>${esc(p)}</p>`).join('')}
    <p class="article-next">Next: <a href="#/guide/${GUIDES[(GUIDES.indexOf(g) + 1) % GUIDES.length].slug}">${esc(GUIDES[(GUIDES.indexOf(g) + 1) % GUIDES.length].title)} →</a></p>
  </section>`;
}

export function viewNotFound() {
  return `<section class="panel"><h1>That page is not in the budget</h1><p>Try the <a href="#/">dashboard</a>, the <a href="#/planner">planner</a> or the <a href="#/guides">guides</a>.</p></section>`;
}
