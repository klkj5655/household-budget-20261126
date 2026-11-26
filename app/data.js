// Household Ledger data — the Rivera household, November 2026.
// Every figure is a real, consistent number: category actuals sum to the
// month's spending, income minus spending minus savings is the leftover,
// and the six-month trend reuses the same monthly totals.
export const household = {
  name: 'The Rivera Household',
  month: 'November 2026',
  members: 'Maya & Jon Rivera, and two children (8 and 5)',
  note: 'Figures are the household’s own November plan. Edits you make on this site update the numbers for this visit only.',
};

export const income = [
  { source: 'Maya — school librarian, salary', amount: 4210.0 },
  { source: 'Jon — electrician, wages', amount: 2637.0 },
];

// planned = the budget set on Nov 1; actual = what has been spent so far.
export const categories = [
  { id: 'housing', name: 'Housing & rent', planned: 1850.0, actual: 1850.0, note: 'Rent, paid Nov 1' },
  { id: 'groceries', name: 'Groceries', planned: 680.0, actual: 712.4, note: 'Two big shops + Thanksgiving food' },
  { id: 'transport', name: 'Transport', planned: 385.0, actual: 398.75, note: 'Fuel, bus passes, one tyre repair' },
  { id: 'utilities', name: 'Utilities', planned: 260.0, actual: 283.1, note: 'Heating came on early this year' },
  { id: 'dining', name: 'Eating out', planned: 220.0, actual: 246.85, note: 'Three takeaways, one birthday lunch' },
  { id: 'entertainment', name: 'Entertainment', planned: 140.0, actual: 128.4, note: 'Cinema once, library the rest' },
  { id: 'health', name: 'Health & pharmacy', planned: 175.0, actual: 192.6, note: 'Dentist check-up + prescriptions' },
  { id: 'clothing', name: 'Clothing', planned: 110.0, actual: 96.25, note: 'Winter coats for the children' },
  { id: 'subscriptions', name: 'Subscriptions', planned: 94.0, actual: 93.8, note: 'Streaming, music, cloud storage' },
  { id: 'childcare', name: 'Childcare', planned: 640.0, actual: 640.0, note: 'After-school club, both children' },
  { id: 'household', name: 'Household & misc', planned: 165.0, actual: 178.3, note: 'Cleaning, repairs, school trips' },
];

export const savings = [
  { id: 'emergency', name: 'Emergency fund', goal: 6000.0, saved: 4362.0, monthly: 585.0, note: 'Three months of essentials, nearly there' },
  { id: 'vacation', name: 'Summer holiday', goal: 2400.0, saved: 1148.0, monthly: 275.0, note: 'A week by the coast in July' },
  { id: 'car', name: 'Next car', goal: 12500.0, saved: 3812.0, monthly: 190.0, note: 'The old one is on 148,000 miles' },
  { id: 'college', name: 'College fund', goal: 25000.0, saved: 6415.0, monthly: 240.0, note: 'Small and steady since 2021' },
];

export const bills = [
  { id: 'rent', name: 'Rent', amount: 1850.0, due: 'Nov 1', paid: true, autopay: true },
  { id: 'electric', name: 'Electricity', amount: 141.2, due: 'Nov 12', paid: true, autopay: true },
  { id: 'internet', name: 'Internet', amount: 79.0, due: 'Nov 15', paid: false, autopay: true },
  { id: 'phone', name: 'Mobile phones (2)', amount: 118.4, due: 'Nov 18', paid: false, autopay: true },
  { id: 'water', name: 'Water', amount: 63.5, due: 'Nov 20', paid: false, autopay: false },
  { id: 'insurance', name: 'Car insurance', amount: 131.75, due: 'Nov 22', paid: false, autopay: true },
  { id: 'gym', name: 'Gym', amount: 38.0, due: 'Nov 25', paid: false, autopay: true },
  { id: 'streaming', name: 'Streaming bundle', amount: 15.99, due: 'Nov 28', paid: false, autopay: true },
];

export const transactions = [
  { date: 'Nov 25', payee: 'GreenMart supermarket', category: 'groceries', amount: 86.4 },
  { date: 'Nov 24', payee: 'City bus — monthly passes', category: 'transport', amount: 112.0 },
  { date: 'Nov 23', payee: 'Riverside Pharmacy', category: 'health', amount: 24.6 },
  { date: 'Nov 22', payee: 'Pasta House — birthday lunch', category: 'dining', amount: 58.3 },
  { date: 'Nov 21', payee: 'GreenMart supermarket', category: 'groceries', amount: 74.15 },
  { date: 'Nov 20', payee: 'Kwik Tyres — puncture repair', category: 'transport', amount: 45.0 },
  { date: 'Nov 19', payee: 'Corner Cinema — family film', category: 'entertainment', amount: 32.0 },
  { date: 'Nov 18', payee: 'Power & Light Co.', category: 'utilities', amount: 141.2 },
  { date: 'Nov 17', payee: 'GreenMart supermarket', category: 'groceries', amount: 68.9 },
  { date: 'Nov 16', payee: 'Kids’ Coats — winter sale', category: 'clothing', amount: 96.25 },
  { date: 'Nov 14', payee: 'Noodle Bar — takeaway', category: 'dining', amount: 34.5 },
  { date: 'Nov 12', payee: 'Dental Care Centre', category: 'health', amount: 85.0 },
  { date: 'Nov 10', payee: 'GreenMart supermarket', category: 'groceries', amount: 92.35 },
  { date: 'Nov 8', payee: 'Hardware Store — tap washers', category: 'household', amount: 18.4 },
  { date: 'Nov 5', payee: 'GreenMart supermarket', category: 'groceries', amount: 118.6 },
  { date: 'Nov 1', payee: 'Rent — Maple Court', category: 'housing', amount: 1850.0 },
];

// Six months of spending, planned vs actual, for the Reports page.
export const months = [
  { month: 'Jun', planned: 4680.0, actual: 5012.3 },
  { month: 'Jul', planned: 4750.0, actual: 5236.8 },
  { month: 'Aug', planned: 4719.0, actual: 4894.15 },
  { month: 'Sep', planned: 4725.0, actual: 5478.6 },
  { month: 'Oct', planned: 4700.0, actual: 5163.25 },
  { month: 'Nov', planned: 4719.0, actual: 4820.45 },
];

export const money = (n) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const totalIncome = () => income.reduce((s, i) => s + i.amount, 0);
export const totalPlanned = () => categories.reduce((s, c) => s + c.planned, 0);
export const totalActual = () => categories.reduce((s, c) => s + c.actual, 0);
export const totalSavings = () => savings.reduce((s, g) => s + g.monthly, 0);
export const leftover = () => totalIncome() - totalActual() - totalSavings();
export const savingsRate = () => (totalSavings() / totalIncome()) * 100;

// One status word, used everywhere: green under plan, amber within 10% over, red beyond.
export const statusOf = (planned, actual) => {
  if (actual <= planned) return 'ok';
  if (actual <= planned * 1.1) return 'warn';
  return 'over';
};
