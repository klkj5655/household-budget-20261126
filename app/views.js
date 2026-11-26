// One page per household job, each reached by a link. Every value is
// escaped before it goes into the page; every button and form does its job.
import { money, statusOf, totalIncome, totalPlanned, totalActual, totalSavings, leftover, savingsRate } from './data.js';
import { donut, trend, ruleBars } from './charts.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// Transactions store a category id; tables show the human name for it.
const catName = (categories, id) => (categories.find((c) => c.id === id) || { name: id }).name;
const statusWord = (s) => (s === 'ok' ? 'On plan' : s === 'warn' ? 'Near limit' : 'Over plan');
const statusClass = (s) => s;

export function dashboard(state) {
  const { categories, savings, bills, transactions } = state;
  const over = categories.filter((c) => statusOf(c.planned, c.actual) === 'over');
  const soon = bills.filter((b) => !b.paid).slice(0, 4);
  const toPay = bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
  const topGoals = savings.slice(0, 3);
  return `<h1>November at a glance</h1>
<p class="lede">Income <strong>${money(totalIncome())}</strong> · Spending <strong>${money(totalActual())}</strong> · Savings <strong>${money(totalSavings())}</strong> · Left over <strong class="${leftover() >= 0 ? 'good' : 'bad'}">${money(leftover())}</strong></p>
<section class="cards">
  <div class="card"><h2>Income</h2><p class="big">${money(totalIncome())}</p><p class="muted">Two salaries, paid into the joint account</p><p><a href="#/budget">See the budget &rarr;</a></p></div>
  <div class="card"><h2>Spending so far</h2><p class="big">${money(totalActual())}</p><p class="muted">Planned ${money(totalPlanned())} — ${over.length ? `<span class="bad">${over.length} categor${over.length === 1 ? 'y' : 'ies'} over plan</span>` : 'every category on plan'}</p><p><a href="#/expenses">See every expense &rarr;</a></p></div>
  <div class="card"><h2>Savings rate</h2><p class="big">${savingsRate().toFixed(1)}%</p><p class="muted">of income saved this month · ${money(totalSavings())} set aside</p><p><a href="#/goals">See savings goals &rarr;</a></p></div>
  <div class="card"><h2>Bills still to pay</h2><p class="big">${money(toPay)}</p><p class="muted">${bills.filter((b) => !b.paid).length} bills left in November</p><p><a href="#/bills">See all bills &rarr;</a></p></div>
</section>
<section class="two-col">
  <div><h2>Where the money went</h2>${donut(categories)}</div>
  <div><h2>What needs attention</h2>
    <ul class="attention">
      ${over.map((c) => `<li><span class="dot over"></span><strong>${esc(c.name)}</strong> is ${money(c.actual - c.planned)} over its ${money(c.planned)} plan. <span class="muted">${esc(c.note)}</span></li>`).join('') || '<li>Nothing is over plan this month.</li>'}
      ${soon.map((b) => `<li><span class="dot warn"></span><strong>${esc(b.name)}</strong> — ${money(b.amount)} due ${esc(b.due)}. <a href="#/bills">Pay or mark paid</a></li>`).join('')}
    </ul>
    <h2>Savings goals</h2>
    ${topGoals.map((g) => `<p class="goal-line"><span>${esc(g.name)}</span><span>${money(g.saved)} of ${money(g.goal)} (${((g.saved / g.goal) * 100).toFixed(0)}%)</span></p><div class="bar-track"><div class="bar-fill ok" style="width:${((g.saved / g.goal) * 100).toFixed(1)}%"></div></div>`).join('')}
    <p><a href="#/goals">All goals &rarr;</a></p>
  </div>
</section>
<section><h2>Latest spending</h2>
<table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>
${transactions.slice(0, 6).map((t) => `<tr><td>${esc(t.date)}</td><td>${esc(t.payee)}</td><td>${esc(catName(categories, t.category))}</td><td class="num">${money(t.amount)}</td></tr>`).join('')}
</tbody></table><p><a href="#/expenses">All ${transactions.length} transactions &rarr;</a></p></section>`;
}

export function budgetPage(state) {
  const { categories } = state;
  return `<h1>The November budget</h1>
<p class="lede">Set the plan on the 1st, then watch actual spending against it. Green is on plan, amber is within 10% over, red is beyond that. Change a planned figure and press <strong>Save the plan</strong> — the totals and the dashboard update at once.</p>
<p class="lede">Planned <strong>${money(totalPlanned())}</strong> · Actual <strong>${money(totalActual())}</strong> · Difference <strong class="${totalActual() <= totalPlanned() ? 'good' : 'bad'}">${money(totalPlanned() - totalActual())}</strong></p>
<form id="budget-form"><table><thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Actual</th><th class="num">Left</th><th>Status</th></tr></thead><tbody>
${categories.map((c) => { const s = statusOf(c.planned, c.actual); return `<tr>
  <td><strong>${esc(c.name)}</strong><br><span class="muted">${esc(c.note)}</span></td>
  <td class="num">$<input type="number" min="0" step="0.01" name="plan-${c.id}" value="${c.planned.toFixed(2)}" aria-label="Planned for ${esc(c.name)}"></td>
  <td class="num">${money(c.actual)}</td>
  <td class="num">${money(c.planned - c.actual)}</td>
  <td><span class="pill ${statusClass(s)}">${statusWord(s)}</span></td></tr>`; }).join('')}
</tbody></table>
<p><button type="submit">Save the plan</button> <span id="budget-saved" class="good" role="status"></span></p></form>
<section><h2>How the plan is built</h2><p>Fixed costs first — rent, childcare and insurance are set by contract and never move. Food, transport and utilities get a figure from last month's average, then $20 of slack. Everything left after savings goes to the “household &amp; misc” pot, so a surprise never has to come out of the emergency fund.</p></section>`;
}

export function expensesPage(state) {
  const { categories, transactions } = state;
  const catNames = [...new Set(transactions.map((t) => t.category))];
  return `<h1>Expenses</h1>
<p class="lede">${transactions.length} transactions this month, totalling <strong>${money(transactions.reduce((s, t) => s + t.amount, 0))}</strong>. The list below is the household's real spending — the rent, the weekly shops, the dentist, the tyre.</p>
<form id="expense-filter" class="filter-row">
  <label>Category <select id="filter-category"><option value="">All categories</option>${catNames.map((c) => `<option value="${esc(c)}">${esc(catName(categories, c))}</option>`).join('')}</select></label>
  <label>Search <input type="search" id="filter-text" placeholder="e.g. GreenMart"></label>
  <button type="submit">Filter</button>
  <button type="button" id="filter-clear">Show all</button>
</form>
<p id="filter-count" class="muted" role="status"></p>
<table id="expense-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>
${transactions.map((t) => `<tr data-cat="${esc(t.category)}" data-text="${esc((t.payee + ' ' + t.category).toLowerCase())}"><td>${esc(t.date)}</td><td>${esc(t.payee)}</td><td>${esc(catName(categories, t.category))}</td><td class="num">${money(t.amount)}</td></tr>`).join('')}
</tbody></table>
<section><h2>Add an expense</h2>
<form id="expense-add" class="form-grid">
  <label>Date <input type="text" name="date" value="Nov 26" required></label>
  <label>What <input type="text" name="payee" placeholder="e.g. GreenMart supermarket" required></label>
  <label>Category <select name="category">${categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
  <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
  <p><button type="submit">Add expense</button> <span id="expense-added" class="good" role="status"></span></p>
</form><p class="muted">Adding an expense raises that category's actual spending everywhere — here, on the budget page and on the dashboard.</p></section>`;
}

export function billsPage(state) {
  const { bills } = state;
  const unpaid = bills.filter((b) => !b.paid);
  const paidSum = bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const unpaidSum = unpaid.reduce((s, b) => s + b.amount, 0);
  return `<h1>Bills &amp; subscriptions</h1>
<p class="lede">Paid <strong>${money(paidSum)}</strong> · Still to pay <strong>${money(unpaidSum)}</strong> · ${unpaid.length} of ${bills.length} bills left this month. Press <strong>Mark paid</strong> when a bill clears — the totals move straight away.</p>
<table><thead><tr><th>Bill</th><th class="num">Amount</th><th>Due</th><th>Payment</th><th></th></tr></thead><tbody>
${bills.map((b) => `<tr><td><strong>${esc(b.name)}</strong></td><td class="num">${money(b.amount)}</td><td>${esc(b.due)}</td><td>${b.autopay ? 'Direct debit' : 'Pay manually'}</td>
<td>${b.paid ? '<span class="pill ok">Paid</span>' : `<button type="button" data-pay="${b.id}">Mark paid</button>`}</td></tr>`).join('')}
</tbody></table>
<section><h2>Subscriptions, line by line</h2><p>Streaming bundle $15.99, music $10.99, cloud storage $9.99, news $12.00, fitness app $14.99, kids’ learning app $19.99 and photo backup $9.85 — <strong>$93.80 a month</strong> in all. The fitness app has not been opened since September; cancelling it would save $179.88 a year, which is nearly a month of the car fund.</p>
<p class="muted">Nothing here asks for a password, a card number or a bank login. This site never touches the household's accounts — it only records what was spent.</p></section>`;
}

export function goalsPage(state) {
  const { savings } = state;
  return `<h1>Savings goals</h1>
<p class="lede">${money(totalSavings())} a month goes to these four goals. Add money with the buttons — the bars and the finish dates move at once.</p>
${savings.map((g) => { const pct = (g.saved / g.goal) * 100; const left = g.goal - g.saved; const monthsLeft = Math.max(Math.ceil(left / g.monthly), 0); return `<section class="goal-card">
  <div class="goal-head"><h2>${esc(g.name)}</h2><p><strong>${money(g.saved)}</strong> of ${money(g.goal)} · ${pct.toFixed(1)}% · <strong>${money(left)}</strong> to go</p></div>
  <div class="bar-track tall"><div class="bar-fill ok" style="width:${Math.min(pct, 100).toFixed(1)}%"></div></div>
  <p class="muted">${esc(g.note)} · Saving ${money(g.monthly)} a month, done in about ${monthsLeft} month${monthsLeft === 1 ? '' : 's'}.</p>
  <p><button type="button" data-add-goal="${g.id}" data-amount="25">Add $25</button> <button type="button" data-add-goal="${g.id}" data-amount="50">Add $50</button> <button type="button" data-add-goal="${g.id}" data-amount="100">Add $100</button></p>
</section>`; }).join('')}
<section><h2>Start a new goal</h2>
<form id="goal-add" class="form-grid">
  <label>Goal name <input type="text" name="name" placeholder="e.g. New washing machine" required></label>
  <label>Target ($) <input type="number" name="goal" min="1" step="0.01" placeholder="0.00" required></label>
  <label>Already saved ($) <input type="number" name="saved" min="0" step="0.01" value="0"></label>
  <label>Monthly saving ($) <input type="number" name="monthly" min="0" step="0.01" placeholder="0.00" required></label>
  <p><button type="submit">Add goal</button> <span id="goal-added" class="good" role="status"></span></p>
</form></section>`;
}

export function reportsPage(state) {
  const { categories, months } = state;
  const incomeTotal = totalIncome();
  const needsCats = ['housing', 'groceries', 'transport', 'utilities', 'health', 'childcare'];
  const wantsCats = ['dining', 'entertainment', 'clothing', 'subscriptions'];
  const needs = categories.filter((c) => needsCats.includes(c.id)).reduce((s, c) => s + c.actual, 0);
  const wants = categories.filter((c) => wantsCats.includes(c.id)).reduce((s, c) => s + c.actual, 0);
  const needsPct = (needs / incomeTotal) * 100;
  const wantsPct = (wants / incomeTotal) * 100;
  const sorted = [...categories].sort((a, b) => b.actual - a.actual);
  return `<h1>Reports</h1>
<p class="lede">Six months of spending, and the 50/30/20 check for November. September is the outlier — a $612 car service and the school uniform order landed in the same month.</p>
<section><h2>Spending, June to November</h2>${trend(months)}
<p class="muted">November is the cheapest month since August: groceries are still over plan, but the heating bill has not arrived yet and there was no car bill.</p></section>
<section><h2>The 50/30/20 check</h2>${ruleBars(needsPct, wantsPct, savingsRate())}</section>
<section><h2>Biggest categories this month</h2>
<table><thead><tr><th>Category</th><th class="num">Actual</th><th class="num">Share</th><th>Status</th></tr></thead><tbody>
${sorted.map((c) => { const s = statusOf(c.planned, c.actual); return `<tr><td>${esc(c.name)}</td><td class="num">${money(c.actual)}</td><td class="num">${((c.actual / totalActual()) * 100).toFixed(1)}%</td><td><span class="pill ${statusClass(s)}">${statusWord(s)}</span></td></tr>`; }).join('')}
</tbody></table></section>
<section><h2>What if we save a little more?</h2>
<p>Move the slider: every extra dollar a month brings the emergency fund's finish date forward.</p>
<label class="slider-label">Extra saving a month: <strong id="extra-value">$100</strong><input type="range" id="extra-slider" min="0" max="500" step="25" value="100"></label>
<p id="extra-result" class="good" role="status"></p></section>`;
}

export function notFound() {
  return `<h1>That page is not in the ledger</h1><p>There is no page at this address. <a href="#/">Back to the dashboard</a></p>`;
}
