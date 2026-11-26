// Household Ledger data — the Rivera household, November 2026.
// Every figure is a real, consistent number: the category actuals add up to
// the month's spending, income minus spending minus savings is the leftover,
// and the six-month trend reuses the same monthly totals, so no page can
// disagree with another about a number.
const cat = (id, name, planned, actual, note) => ({ id, name, planned, actual, note });
const goal = (id, name, target, saved, monthly, note) => ({ id, name, goal: target, saved, monthly, note });
const bill = (id, name, amount, due, paid, autopay) => ({ id, name, amount, due, paid, autopay });
const tx = (date, payee, category, amount) => ({ date, payee, category, amount });
const mo = (month, planned, actual) => ({ month, planned, actual });

export const household = {
  name: 'The Rivera Household',
  month: 'November 2026',
  members: 'Maya & Jon Rivera, and two children (8 and 5)',
  note: 'Figures are the household’s own November plan. Edits you make on this site update the numbers for this visit only.',
};

export const income = [
  { source: 'Maya — school librarian, salary', amount: 4210 },
  { source: 'Jon — electrician, wages', amount: 2637 },
];

// planned = the budget set on Nov 1; actual = what has been spent so far.
export const categories = [
  cat('housing', 'Housing & rent', 1850, 1850, 'Rent, paid Nov 1'),
  cat('groceries', 'Groceries', 680, 712.4, 'Two big shops + Thanksgiving food'),
  cat('transport', 'Transport', 385, 398.75, 'Fuel, bus passes, one tyre repair'),
  cat('utilities', 'Utilities', 260, 283.1, 'Heating came on early this year'),
  cat('dining', 'Eating out', 220, 246.85, 'Three takeaways, one birthday lunch'),
  cat('entertainment', 'Entertainment', 140, 128.4, 'Cinema once, library the rest'),
  cat('health', 'Health & pharmacy', 175, 192.6, 'Dentist check-up + prescriptions'),
  cat('clothing', 'Clothing', 110, 96.25, 'Winter coats for the children'),
  cat('subscriptions', 'Subscriptions', 94, 93.8, 'Streaming, music, cloud storage'),
  cat('childcare', 'Childcare', 640, 640, 'After-school club, both children'),
  cat('household', 'Household & misc', 165, 178.3, 'Cleaning, repairs, school trips'),
];

export const savings = [
  goal('emergency', 'Emergency fund', 6000, 4362, 585, 'Three months of essentials, nearly there'),
  goal('vacation', 'Summer holiday', 2400, 1148, 275, 'A week by the coast in July'),
  goal('car', 'Next car', 12500, 3812, 190, 'The old one is on 148,000 miles'),
  goal('college', 'College fund', 25000, 6415, 240, 'Small and steady since 2021'),
];

export const bills = [
  bill('rent', 'Rent', 1850, 'Nov 1', true, true),
  bill('electric', 'Electricity', 141.2, 'Nov 12', true, true),
  bill('internet', 'Internet', 79, 'Nov 15', false, true),
  bill('phone', 'Mobile phones (2)', 118.4, 'Nov 18', false, true),
  bill('water', 'Water', 63.5, 'Nov 20', false, false),
  bill('insurance', 'Car insurance', 131.75, 'Nov 22', false, true),
  bill('gym', 'Gym', 38, 'Nov 25', false, true),
  bill('streaming', 'Streaming bundle', 15.99, 'Nov 28', false, true),
];

export const transactions = [
  tx('Nov 25', 'GreenMart supermarket', 'groceries', 86.4),
  tx('Nov 24', 'City bus — monthly passes', 'transport', 112),
  tx('Nov 23', 'Riverside Pharmacy', 'health', 24.6),
  tx('Nov 22', 'Pasta House — birthday lunch', 'dining', 58.3),
  tx('Nov 21', 'GreenMart supermarket', 'groceries', 74.15),
  tx('Nov 20', 'Kwik Tyres — puncture repair', 'transport', 45),
  tx('Nov 19', 'Corner Cinema — family film', 'entertainment', 32),
  tx('Nov 18', 'Power & Light Co.', 'utilities', 141.2),
  tx('Nov 17', 'GreenMart supermarket', 'groceries', 68.9),
  tx('Nov 16', 'Kids’ Coats — winter sale', 'clothing', 96.25),
  tx('Nov 14', 'Noodle Bar — takeaway', 'dining', 34.5),
  tx('Nov 12', 'Dental Care Centre', 'health', 85),
  tx('Nov 10', 'GreenMart supermarket', 'groceries', 92.35),
  tx('Nov 8', 'Hardware Store — tap washers', 'household', 18.4),
  tx('Nov 5', 'GreenMart supermarket', 'groceries', 118.6),
  tx('Nov 1', 'Rent — Maple Court', 'housing', 1850),
];

// Six months of spending, planned vs actual, for the Reports page.
export const months = [
  mo('Jun', 4680, 5012.3),
  mo('Jul', 4750, 5236.8),
  mo('Aug', 4719, 4894.15),
  mo('Sep', 4725, 5478.6),
  mo('Oct', 4700, 5163.25),
  mo('Nov', 4719, 4820.45),
];

export const money = (n) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const sum = (rows, pick) => rows.reduce((total, row) => total + pick(row), 0);
export const totalIncome = () => sum(income, (i) => i.amount);
export const totalPlanned = () => sum(categories, (c) => c.planned);
export const totalActual = () => sum(categories, (c) => c.actual);
export const totalSavings = () => sum(savings, (g) => g.monthly);
export const leftover = () => totalIncome() - totalActual() - totalSavings();
export const savingsRate = () => (totalSavings() / totalIncome()) * 100;

// One status word, used everywhere: green under plan, amber within 10% over, red beyond.
export const statusOf = (planned, actual) => {
  if (actual <= planned) return 'ok';
  if (actual <= planned * 1.1) return 'warn';
  return 'over';
};
