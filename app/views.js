// One page per household job, each reached by a link. Every value is
// escaped before it goes into the page; every button and form does its job.
import { money, statusOf, totalIncome, totalPlanned, totalActual, totalSavings, leftover, savingsRate } from './data.js';
import { donut, trend, ruleBars } from './charts.js';

const h = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
// Transactions store a category id; tables show the human name for it.
const displayName = (categories, id) => {
  const found = categories.find((c) => c.id === id);
  return found ? found.name : id;
};
const label = (s) => (s === 'ok' ? 'On plan' : s === 'warn' ? 'Near limit' : 'Over plan');
const tone = (s) => s;
const pill = (s) => '<span class="pill ' + tone(s) + '">' + label(s) + '</span>';
const link = (href, text) => '<a href="' + href + '">' + text + '</a>';
const strong = (text) => '<strong>' + text + '</strong>';

function dashboard(state) {
  const cats = state.categories;
  const goals = state.savings;
  const bills = state.bills;
  const txs = state.transactions;
  const over = cats.filter((c) => statusOf(c.planned, c.actual) === 'over');
  const soon = bills.filter((b) => !b.paid).slice(0, 4);
  const toPay = bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
  const left = leftover();
  const leftClass = left >= 0 ? 'good' : 'bad';
  const lede = '<p class="lede">Income ' + strong(money(totalIncome())) + ' · Spending ' + strong(money(totalActual())) +
    ' · Savings ' + strong(money(totalSavings())) + ' · Left over <strong class="' + leftClass + '">' + money(left) + '</strong></p>';
  const spendingNote = over.length
    ? '<span class="bad">' + over.length + ' categor' + (over.length === 1 ? 'y' : 'ies') + ' over plan</span>'
    : 'every category on plan';
  const cards = '<section class="cards">'
    + '<div class="card"><h2>Income</h2><p class="big">' + money(totalIncome()) + '</p><p class="muted">Two salaries, paid into the joint account</p><p>' + link('#/budget', 'See the budget &rarr;') + '</p></div>'
    + '<div class="card"><h2>Spending so far</h2><p class="big">' + money(totalActual()) + '</p><p class="muted">Planned ' + money(totalPlanned()) + ' — ' + spendingNote + '</p><p>' + link('#/expenses', 'See every expense &rarr;') + '</p></div>'
    + '<div class="card"><h2>Savings rate</h2><p class="big">' + savingsRate().toFixed(1) + '%</p><p class="muted">of income saved this month · ' + money(totalSavings()) + ' set aside</p><p>' + link('#/goals', 'See savings goals &rarr;') + '</p></div>'
    + '<div class="card"><h2>Bills still to pay</h2><p class="big">' + money(toPay) + '</p><p class="muted">' + bills.filter((b) => !b.paid).length + ' bills left in November</p><p>' + link('#/bills', 'See all bills &rarr;') + '</p></div>'
    + '</section>';
  const attentionItems = over.map((c) => '<li><span class="dot over"></span>' + strong(h(c.name)) + ' is ' + money(c.actual - c.planned) +
    ' over its ' + money(c.planned) + ' plan. <span class="muted">' + h(c.note) + '</span></li>');
  if (over.length === 0) attentionItems.push('<li>Nothing is over plan this month.</li>');
  soon.forEach((b) => attentionItems.push('<li><span class="dot warn"></span>' + strong(h(b.name)) + ' — ' + money(b.amount) +
    ' due ' + h(b.due) + '. ' + link('#/bills', 'Pay or mark paid') + '</li>'));
  const goalLines = goals.slice(0, 3).map((g) => {
    const pct = (g.saved / g.goal) * 100;
    return '<p class="goal-line"><span>' + h(g.name) + '</span><span>' + money(g.saved) + ' of ' + money(g.goal) +
      ' (' + pct.toFixed(0) + '%)</span></p><div class="bar-track"><div class="bar-fill ok" style="width:' + pct.toFixed(1) + '%"></div></div>';
  });
  const twoCol = '<section class="two-col"><div><h2>Where the money went</h2>' + donut(cats) + '</div><div><h2>What needs attention</h2>'
    + '<ul class="attention">' + attentionItems.join('') + '</ul><h2>Savings goals</h2>' + goalLines.join('')
    + '<p>' + link('#/goals', 'All goals &rarr;') + '</p></div></section>';
  const latestRows = txs.slice(0, 6).map((t) => '<tr><td>' + h(t.date) + '</td><td>' + h(t.payee) + '</td><td>' +
    h(displayName(cats, t.category)) + '</td><td class="num">' + money(t.amount) + '</td></tr>');
  const latest = '<section><h2>Latest spending</h2><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>'
    + latestRows.join('') + '</tbody></table><p>' + link('#/expenses', 'All ' + txs.length + ' transactions &rarr;') + '</p></section>';
  return '<h1>November at a glance</h1>' + lede + cards + twoCol + latest;
}

function budgetRow(c) {
  const s = statusOf(c.planned, c.actual);
  return '<tr><td>' + strong(h(c.name)) + '<br><span class="muted">' + h(c.note) + '</span></td>'
    + '<td class="num">$<input type="number" min="0" step="0.01" name="plan-' + c.id + '" value="' + c.planned.toFixed(2) + '" aria-label="Planned for ' + h(c.name) + '"></td>'
    + '<td class="num">' + money(c.actual) + '</td>'
    + '<td class="num">' + money(c.planned - c.actual) + '</td>'
    + '<td>' + pill(s) + '</td></tr>';
}

function budgetPage(state) {
  const cats = state.categories;
  const diff = totalPlanned() - totalActual();
  const diffClass = totalActual() <= totalPlanned() ? 'good' : 'bad';
  const intro = '<p class="lede">Set the plan on the 1st, then watch actual spending against it. Green is on plan, amber is within 10% over, red is beyond that. Change a planned figure and press ' +
    strong('Save the plan') + ' — the totals and the dashboard update at once.</p>';
  const totals = '<p class="lede">Planned ' + strong(money(totalPlanned())) + ' · Actual ' + strong(money(totalActual())) +
    ' · Difference <strong class="' + diffClass + '">' + money(diff) + '</strong></p>';
  const head = '<thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Actual</th><th class="num">Left</th><th>Status</th></tr></thead>';
  const form = '<form id="budget-form"><table>' + head + '<tbody>' + cats.map(budgetRow).join('') + '</tbody></table>'
    + '<p><button type="submit">Save the plan</button> <span id="budget-saved" class="good" role="status"></span></p></form>';
  const how = '<section><h2>How the plan is built</h2><p>Fixed costs first — rent, childcare and insurance are set by contract and never move. Food, transport and utilities get a figure from last month’s average, then $20 of slack. Everything left after savings goes to the “household &amp; misc” pot, so a surprise never has to come out of the emergency fund.</p></section>';
  return '<h1>The November budget</h1>' + intro + totals + form + how;
}

function expenseRow(cats, t) {
  return '<tr data-cat="' + h(t.category) + '" data-text="' + h((t.payee + ' ' + t.category).toLowerCase()) + '"><td>' + h(t.date) +
    '</td><td>' + h(t.payee) + '</td><td>' + h(displayName(cats, t.category)) + '</td><td class="num">' + money(t.amount) + '</td></tr>';
}

function expensesPage(state) {
  const cats = state.categories;
  const txs = state.transactions;
  const total = txs.reduce((s, t) => s + t.amount, 0);
  const used = [...new Set(txs.map((t) => t.category))];
  const options = used.map((c) => '<option value="' + h(c) + '">' + h(displayName(cats, c)) + '</option>').join('');
  const categoryOptions = cats.map((c) => '<option value="' + c.id + '">' + h(c.name) + '</option>').join('');
  const head = '<h1>Expenses</h1><p class="lede">' + txs.length + ' transactions this month, totalling ' + strong(money(total)) +
    '. The list below is the household’s real spending — the rent, the weekly shops, the dentist, the tyre.</p>';
  const filter = '<form id="expense-filter" class="filter-row">'
    + '<label>Category <select id="filter-category"><option value="">All categories</option>' + options + '</select></label>'
    + '<label>Search <input type="search" id="filter-text" placeholder="e.g. GreenMart"></label>'
    + '<button type="submit">Filter</button> <button type="button" id="filter-clear">Show all</button></form>'
    + '<p id="filter-count" class="muted" role="status"></p>';
  const table = '<table id="expense-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>'
    + txs.map((t) => expenseRow(cats, t)).join('') + '</tbody></table>';
  const addForm = '<section><h2>Add an expense</h2><form id="expense-add" class="form-grid">'
    + '<label>Date <input type="text" name="date" value="Nov 26" required></label>'
    + '<label>What <input type="text" name="payee" placeholder="e.g. GreenMart supermarket" required></label>'
    + '<label>Category <select name="category">' + categoryOptions + '</select></label>'
    + '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>'
    + '<p><button type="submit">Add expense</button> <span id="expense-added" class="good" role="status"></span></p>'
    + '</form><p class="muted">Adding an expense raises that category’s actual spending everywhere — here, on the budget page and on the dashboard.</p></section>';
  return head + filter + table + addForm;
}

function billRow(b) {
  const action = b.paid ? '<span class="pill ok">Paid</span>' : '<button type="button" data-pay="' + b.id + '">Mark paid</button>';
  return '<tr><td>' + strong(h(b.name)) + '</td><td class="num">' + money(b.amount) + '</td><td>' + h(b.due) + '</td><td>' +
    (b.autopay ? 'Direct debit' : 'Pay manually') + '</td><td>' + action + '</td></tr>';
}

function billsPage(state) {
  const bills = state.bills;
  const unpaid = bills.filter((b) => !b.paid);
  const paidSum = bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const unpaidSum = unpaid.reduce((s, b) => s + b.amount, 0);
  const lede = '<p class="lede">Paid ' + strong(money(paidSum)) + ' · Still to pay ' + strong(money(unpaidSum)) + ' · ' +
    unpaid.length + ' of ' + bills.length + ' bills left this month. Press ' + strong('Mark paid') + ' when a bill clears — the totals move straight away.</p>';
  const table = '<table><thead><tr><th>Bill</th><th class="num">Amount</th><th>Due</th><th>Payment</th><th></th></tr></thead><tbody>'
    + bills.map(billRow).join('') + '</tbody></table>';
  const subs = '<section><h2>Subscriptions, line by line</h2><p>Streaming bundle $15.99, music $10.99, cloud storage $9.99, news $12.00, fitness app $14.99, kids’ learning app $19.99 and photo backup $9.85 — ' +
    strong('$93.80 a month') + ' in all. The fitness app has not been opened since September; cancelling it would save $179.88 a year, which is nearly a month of the car fund.</p>'
    + '<p class="muted">Nothing here asks for a password, a card number or a bank login. This site never touches the household’s accounts — it only records what was spent.</p></section>';
  return '<h1>Bills &amp; subscriptions</h1>' + lede + table + subs;
}

function goalCard(g) {
  const pct = (g.saved / g.goal) * 100;
  const left = g.goal - g.saved;
  const monthsLeft = Math.max(Math.ceil(left / g.monthly), 0);
  const monthsWord = monthsLeft === 1 ? '' : 's';
  const head = '<div class="goal-head"><h2>' + h(g.name) + '</h2><p>' + strong(money(g.saved)) + ' of ' + money(g.goal) +
    ' · ' + pct.toFixed(1) + '% · ' + strong(money(left)) + ' to go</p></div>';
  const bar = '<div class="bar-track tall"><div class="bar-fill ok" style="width:' + Math.min(pct, 100).toFixed(1) + '%"></div></div>';
  const note = '<p class="muted">' + h(g.note) + ' · Saving ' + money(g.monthly) + ' a month, done in about ' + monthsLeft + ' month' + monthsWord + '.</p>';
  const buttons = '<p><button type="button" data-add-goal="' + g.id + '" data-amount="25">Add $25</button> ' +
    '<button type="button" data-add-goal="' + g.id + '" data-amount="50">Add $50</button> ' +
    '<button type="button" data-add-goal="' + g.id + '" data-amount="100">Add $100</button></p>';
  return '<section class="goal-card">' + head + bar + note + buttons + '</section>';
}

function goalsPage(state) {
  const goals = state.savings;
  const lede = '<p class="lede">' + money(totalSavings()) + ' a month goes to these four goals. Add money with the buttons — the bars and the finish dates move at once.</p>';
  const addForm = '<section><h2>Start a new goal</h2><form id="goal-add" class="form-grid">'
    + '<label>Goal name <input type="text" name="name" placeholder="e.g. New washing machine" required></label>'
    + '<label>Target ($) <input type="number" name="goal" min="1" step="0.01" placeholder="0.00" required></label>'
    + '<label>Already saved ($) <input type="number" name="saved" min="0" step="0.01" value="0"></label>'
    + '<label>Monthly saving ($) <input type="number" name="monthly" min="0" step="0.01" placeholder="0.00" required></label>'
    + '<p><button type="submit">Add goal</button> <span id="goal-added" class="good" role="status"></span></p>'
    + '</form></section>';
  return '<h1>Savings goals</h1>' + lede + goals.map(goalCard).join('') + addForm;
}

function reportsPage(state) {
  const cats = state.categories;
  const months = state.months;
  const incomeTotal = totalIncome();
  const needsCats = ['housing', 'groceries', 'transport', 'utilities', 'health', 'childcare'];
  const wantsCats = ['dining', 'entertainment', 'clothing', 'subscriptions'];
  const addUp = (ids) => cats.filter((c) => ids.includes(c.id)).reduce((s, c) => s + c.actual, 0);
  const needs = addUp(needsCats);
  const wants = addUp(wantsCats);
  const needsPct = (needs / incomeTotal) * 100;
  const wantsPct = (wants / incomeTotal) * 100;
  const ranked = [...cats].sort((a, b) => b.actual - a.actual);
  const rows = ranked.map((c) => {
    const s = statusOf(c.planned, c.actual);
    return '<tr><td>' + h(c.name) + '</td><td class="num">' + money(c.actual) + '</td><td class="num">' +
      ((c.actual / totalActual()) * 100).toFixed(1) + '%</td><td>' + pill(s) + '</td></tr>';
  });
  const table = '<table><thead><tr><th>Category</th><th class="num">Actual</th><th class="num">Share</th><th>Status</th></tr></thead><tbody>' + rows.join('') + '</tbody></table>';
  const head = '<h1>Reports</h1><p class="lede">Six months of spending, and the 50/30/20 check for November. September is the outlier — a $612 car service and the school uniform order landed in the same month.</p>';
  const sixMonths = '<section><h2>Spending, June to November</h2>' + trend(months)
    + '<p class="muted">November is the cheapest month since August: groceries are still over plan, but the heating bill has not arrived yet and there was no car bill.</p></section>';
  const rule = '<section><h2>The 50/30/20 check</h2>' + ruleBars(needsPct, wantsPct, savingsRate()) + '</section>';
  const biggest = '<section><h2>Biggest categories this month</h2>' + table + '</section>';
  const whatIf = '<section><h2>What if we save a little more?</h2><p>Move the slider: every extra dollar a month brings the emergency fund’s finish date forward.</p>'
    + '<label class="slider-label">Extra saving a month: <strong id="extra-value">$100</strong><input type="range" id="extra-slider" min="0" max="500" step="25" value="100"></label>'
    + '<p id="extra-result" class="good" role="status"></p></section>';
  return head + sixMonths + rule + biggest + whatIf;
}

function notFound() {
  return '<h1>That page is not in the ledger</h1><p>There is no page at this address. ' + link('#/', 'Back to the dashboard') + '</p>';
}

export { dashboard, budgetPage, expensesPage, billsPage, goalsPage, reportsPage, notFound };
