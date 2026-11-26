// Router, state and wiring. The site is one page with hash routes, so every
// section is a real link: #/ #/budget #/expenses #/bills #/goals #/reports.
// State lives in memory for this visit; nothing is sent anywhere.
import { categories as catData, savings as savData, bills as billData, transactions as txData, months, money } from './data.js';
import { dashboard, budgetPage, expensesPage, billsPage, goalsPage, reportsPage, notFound } from './views.js';

const root = document.getElementById('app');
const store = {
  categories: catData.map((c) => ({ ...c })),
  savings: savData.map((g) => ({ ...g })),
  bills: billData.map((b) => ({ ...b })),
  transactions: txData.map((t) => ({ ...t })),
  months,
};

const pages = {
  '': dashboard,
  budget: budgetPage,
  expenses: expensesPage,
  bills: billsPage,
  goals: goalsPage,
  reports: reportsPage,
};

function currentRoute() {
  return location.hash.replace(/^#\/?/, '').split('/')[0] || '';
}

function paint() {
  window.__shotReady = false;
  const route = currentRoute();
  const view = pages[route] || notFound;
  document.title = view === dashboard
    ? 'Household Ledger'
    : route[0].toUpperCase() + route.slice(1) + ' | Household Ledger';
  root.innerHTML = view(store);
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#/' + route);
  });
  const setup = setups[route];
  if (setup) setup();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function setupBudget() {
  const form = document.getElementById('budget-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const values = new FormData(form);
    store.categories.forEach((c) => {
      const v = Number(values.get('plan-' + c.id));
      if (Number.isFinite(v) && v >= 0) c.planned = v;
    });
    paint();
    document.getElementById('budget-saved').textContent = 'Plan saved.';
  });
}

function setupExpenses() {
  const table = document.getElementById('expense-table');
  const catPick = document.getElementById('filter-category');
  const textPick = document.getElementById('filter-text');
  const countLine = document.getElementById('filter-count');
  const applyFilter = () => {
    const cat = catPick.value;
    const text = textPick.value.trim().toLowerCase();
    let shown = 0;
    table.querySelectorAll('tbody tr').forEach((tr) => {
      const matchesCat = !cat || tr.dataset.cat === cat;
      const matchesText = !text || tr.dataset.text.includes(text);
      const visible = matchesCat && matchesText;
      tr.style.display = visible ? '' : 'none';
      if (visible) shown += 1;
    });
    countLine.textContent = shown + ' of ' + store.transactions.length + ' transactions shown.';
  };
  document.getElementById('expense-filter').addEventListener('submit', (e) => { e.preventDefault(); applyFilter(); });
  document.getElementById('filter-clear').addEventListener('click', () => {
    catPick.value = '';
    textPick.value = '';
    applyFilter();
  });
  applyFilter();
  document.getElementById('expense-add').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const amount = Number(fd.get('amount'));
    const picked = String(fd.get('category'));
    const cat = store.categories.find((c) => c.id === picked);
    store.transactions.unshift({
      date: String(fd.get('date')),
      payee: String(fd.get('payee')),
      category: cat ? cat.id : picked,
      amount,
    });
    if (cat) cat.actual = Math.round((cat.actual + amount) * 100) / 100;
    paint();
    document.getElementById('expense-added').textContent = 'Added ' + money(amount) + ' to ' + (cat ? cat.name : picked) + '.';
  });
}

function setupBills() {
  root.querySelectorAll('[data-pay]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = store.bills.find((b) => b.id === btn.dataset.pay);
      if (found) found.paid = true;
      paint();
    });
  });
}

function setupGoals() {
  root.querySelectorAll('[data-add-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = store.savings.find((g) => g.id === btn.dataset.addGoal);
      if (found) found.saved = Math.round((found.saved + Number(btn.dataset.amount)) * 100) / 100;
      paint();
    });
  });
  document.getElementById('goal-add').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    store.savings.push({
      id: 'goal-' + Date.now(),
      name: String(fd.get('name')),
      goal: Number(fd.get('goal')),
      saved: Number(fd.get('saved')) || 0,
      monthly: Number(fd.get('monthly')),
      note: 'Added this visit',
    });
    paint();
    document.getElementById('goal-added').textContent = 'Goal added.';
  });
}

function setupReports() {
  const slider = document.getElementById('extra-slider');
  const valueLine = document.getElementById('extra-value');
  const resultLine = document.getElementById('extra-result');
  const refresh = () => {
    const extra = Number(slider.value);
    valueLine.textContent = money(extra);
    const emergency = store.savings.find((g) => g.id === 'emergency');
    const left = Math.max(emergency.goal - emergency.saved, 0);
    const monthsLeft = Math.max(Math.ceil(left / (emergency.monthly + extra)), 0);
    const baseline = Math.max(Math.ceil(left / emergency.monthly), 0);
    const plural = monthsLeft === 1 ? '' : 's';
    resultLine.textContent = 'An extra ' + money(extra) + ' a month finishes the emergency fund in about ' +
      monthsLeft + ' month' + plural + ' instead of ' + baseline + '.';
  };
  slider.addEventListener('input', refresh);
  refresh();
}

const setups = {
  budget: setupBudget,
  expenses: setupExpenses,
  bills: setupBills,
  goals: setupGoals,
  reports: setupReports,
};

window.addEventListener('hashchange', paint);
paint();
