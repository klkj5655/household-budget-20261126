// Router, state and wiring. The site is one page with hash routes, so every
// section is a real link: #/ #/budget #/expenses #/bills #/goals #/reports.
// State lives in memory for this visit; nothing is sent anywhere.
import { categories as catData, savings as savData, bills as billData, transactions as txData, months, money } from './data.js';
import { dashboard, budgetPage, expensesPage, billsPage, goalsPage, reportsPage, notFound } from './views.js';

const app = document.getElementById('app');
const state = {
  categories: catData.map((c) => ({ ...c })),
  savings: savData.map((g) => ({ ...g })),
  bills: billData.map((b) => ({ ...b })),
  transactions: txData.map((t) => ({ ...t })),
  months,
};

const routes = {
  '': dashboard,
  budget: budgetPage,
  expenses: expensesPage,
  bills: billsPage,
  goals: goalsPage,
  reports: reportsPage,
};

function render() {
  window.__shotReady = false;
  const route = (location.hash.replace(/^#\/?/, '').split('/')[0] || '');
  const page = routes[route] || notFound;
  document.title = `${page === dashboard ? 'Household Ledger' : route[0].toUpperCase() + route.slice(1) + ' | Household Ledger'}`;
  app.innerHTML = page(state);
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === `#/${route}`);
  });
  wire(route);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function wire(route) {
  if (route === 'budget') {
    const form = document.getElementById('budget-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      state.categories.forEach((c) => {
        const v = Number(new FormData(form).get(`plan-${c.id}`));
        if (Number.isFinite(v) && v >= 0) c.planned = v;
      });
      render();
      document.getElementById('budget-saved').textContent = 'Plan saved.';
    });
  }
  if (route === 'expenses') {
    const table = document.getElementById('expense-table');
    const applyFilter = () => {
      const cat = document.getElementById('filter-category').value;
      const text = document.getElementById('filter-text').value.trim().toLowerCase();
      let shown = 0;
      table.querySelectorAll('tbody tr').forEach((tr) => {
        const ok = (!cat || tr.dataset.cat === cat) && (!text || tr.dataset.text.includes(text));
        tr.style.display = ok ? '' : 'none';
        if (ok) shown += 1;
      });
      document.getElementById('filter-count').textContent = `${shown} of ${state.transactions.length} transactions shown.`;
    };
    document.getElementById('expense-filter').addEventListener('submit', (e) => { e.preventDefault(); applyFilter(); });
    document.getElementById('filter-clear').addEventListener('click', () => {
      document.getElementById('filter-category').value = '';
      document.getElementById('filter-text').value = '';
      applyFilter();
    });
    applyFilter();
    document.getElementById('expense-add').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const amount = Number(fd.get('amount'));
      const category = String(fd.get('category'));
      const cat = state.categories.find((c) => c.id === category);
      state.transactions.unshift({
        date: String(fd.get('date')), payee: String(fd.get('payee')),
        category: cat ? cat.id : category, amount,
      });
      if (cat) cat.actual = Math.round((cat.actual + amount) * 100) / 100;
      render();
      document.getElementById('expense-added').textContent = `Added ${money(amount)} to ${cat ? cat.name : category}.`;
    });
  }
  if (route === 'bills') {
    app.querySelectorAll('[data-pay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bill = state.bills.find((b) => b.id === btn.dataset.pay);
        if (bill) bill.paid = true;
        render();
      });
    });
  }
  if (route === 'goals') {
    app.querySelectorAll('[data-add-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const goal = state.savings.find((g) => g.id === btn.dataset.addGoal);
        if (goal) goal.saved = Math.round((goal.saved + Number(btn.dataset.amount)) * 100) / 100;
        render();
      });
    });
    document.getElementById('goal-add').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.savings.push({
        id: `goal-${Date.now()}`, name: String(fd.get('name')),
        goal: Number(fd.get('goal')), saved: Number(fd.get('saved')) || 0,
        monthly: Number(fd.get('monthly')), note: 'Added this visit',
      });
      render();
      document.getElementById('goal-added').textContent = 'Goal added.';
    });
  }
  if (route === 'reports') {
    const slider = document.getElementById('extra-slider');
    const result = document.getElementById('extra-result');
    const update = () => {
      const extra = Number(slider.value);
      document.getElementById('extra-value').textContent = money(extra);
      const emergency = state.savings.find((g) => g.id === 'emergency');
      const left = Math.max(emergency.goal - emergency.saved, 0);
      const monthsLeft = Math.max(Math.ceil(left / (emergency.monthly + extra)), 0);
      result.textContent = `An extra ${money(extra)} a month finishes the emergency fund in about ${monthsLeft} month${monthsLeft === 1 ? '' : 's'} instead of ${Math.max(Math.ceil(left / emergency.monthly), 0)}.`;
    };
    slider.addEventListener('input', update);
    update();
  }
}

window.addEventListener('hashchange', render);
render();
