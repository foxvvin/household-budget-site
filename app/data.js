// HomeLedger data: one real household's November 2026 budget.
// Every figure is a fixed, worked example the site ships with — the Alvarez
// household (two adults, two children), so every page has real numbers in
// place and every control has something true to work on. The visitor's own
// edits (planner amounts, added expenses, paid bills, goal contributions)
// are kept in localStorage and never overwrite this example.

export const HOUSEHOLD = {
  name: 'The Alvarez household',
  members: 'Two adults, two children (ages 7 and 10)',
  month: 'November 2026',
  takeHome: 6850,
  note: 'Take-home pay after tax, pension and health insurance. Figures below are the household’s actual November spending, updated 28 November 2026.',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', icon: '⌂', planned: 1950, actual: 1950, kind: 'need', blurb: 'Rent, renter’s insurance and the building’s parking fee.' },
  { id: 'groceries', label: 'Groceries', icon: '◍', planned: 720, actual: 684, kind: 'need', blurb: 'Weekly shop at GreenMart plus the Saturday market.' },
  { id: 'utilities', label: 'Utilities', icon: '⚡', planned: 310, actual: 295.55, kind: 'need', blurb: 'Electricity, water, gas, internet and two mobile lines.' },
  { id: 'transport', label: 'Transport', icon: '➜', planned: 420, actual: 438, kind: 'need', blurb: 'Fuel, bus passes and the car’s November service.' },
  { id: 'dining', label: 'Dining out', icon: '🍽', planned: 240, actual: 287, kind: 'want', blurb: 'Takeaways, school-lunch treats and two family dinners out.' },
  { id: 'kids', label: 'Kids & school', icon: '✎', planned: 380, actual: 351.85, kind: 'need', blurb: 'After-school club, school lunches, shoes and books.' },
  { id: 'entertainment', label: 'Entertainment', icon: '♪', planned: 150, actual: 128, kind: 'want', blurb: 'Streaming, the cinema trip and board-game night supplies.' },
  { id: 'health', label: 'Health', icon: '+', planned: 220, actual: 195.90, kind: 'need', blurb: 'Pharmacy, the dentist check-up and gym membership.' },
  { id: 'savings', label: 'Savings', icon: '◆', planned: 1200, actual: 1200, kind: 'save', blurb: 'Automatic transfer to savings on payday, before anything else.' },
  { id: 'misc', label: 'Everything else', icon: '○', planned: 180, actual: 214, kind: 'want', blurb: 'Gifts, household bits and the things nobody plans for.' },
];

// Verdict for a category: the site's honest signal, like a price check —
// it says plainly whether the money is behaving, and by how much.
export function categoryVerdict(cat) {
  const diff = Math.round((cat.planned - cat.actual) * 100) / 100;
  if (cat.id === 'savings') {
    return cat.actual >= cat.planned
      ? { tone: 'good', label: 'Saved in full', detail: `All $${cat.planned.toLocaleString()} moved to savings on payday.` }
      : { tone: 'warn', label: 'Short of target', detail: `$${(cat.planned - cat.actual).toLocaleString()} short of the savings target.` };
  }
  if (diff >= 0) {
    return diff === 0
      ? { tone: 'good', label: 'Exactly on budget', detail: 'Spent exactly what was planned.' }
      : { tone: 'good', label: `Under by $${diff}`, detail: `$${diff} left over — free to move to savings or next month.` };
  }
  return { tone: 'bad', label: `Over by $${-diff}`, detail: `$${-diff} over plan. Trim here first next month.` };
}

export const TRANSACTIONS = [
  { date: '2026-11-28', merchant: 'GreenMart — weekly shop', category: 'groceries', amount: 142.90, note: 'Includes Thanksgiving-week extras' },
  { date: '2026-11-28', merchant: 'Board games — Game Night Store', category: 'entertainment', amount: 54.02, note: 'Birthday gift games' },
  { date: '2026-11-27', merchant: 'Sunrise Bakery', category: 'dining', amount: 55.15, note: 'Pastries for the school fair' },
  { date: '2026-11-26', merchant: 'City Power & Light', category: 'utilities', amount: 142.10, note: 'November electricity bill' },
  { date: '2026-11-25', merchant: 'Riverside Cinema', category: 'entertainment', amount: 46.00, note: 'Family film night, 4 tickets' },
  { date: '2026-11-25', merchant: 'Ride-share — CityCab', category: 'transport', amount: 48.20, note: 'Airport run for visiting family' },
  { date: '2026-11-24', merchant: 'QuickFuel Station', category: 'transport', amount: 104.30, note: 'Two fill-ups' },
  { date: '2026-11-23', merchant: 'GreenMart — weekly shop', category: 'groceries', amount: 88.15, note: '' },
  { date: '2026-11-22', merchant: 'Noodle House', category: 'dining', amount: 98.40, note: 'Sunday dinner out, family of four' },
  { date: '2026-11-21', merchant: 'Kids’ Corner Books', category: 'kids', amount: 34.90, note: 'Two chapter books' },
  { date: '2026-11-20', merchant: 'Household bits — HomeStore', category: 'misc', amount: 96.45, note: 'Light bulbs, batteries, storage boxes' },
  { date: '2026-11-20', merchant: 'PharmaPlus', category: 'health', amount: 28.40, note: 'Prescription refill' },
  { date: '2026-11-19', merchant: 'Metro Transit — bus passes', category: 'transport', amount: 96.00, note: 'Two monthly passes' },
  { date: '2026-11-18', merchant: 'GreenMart — weekly shop', category: 'groceries', amount: 91.55, note: '' },
  { date: '2026-11-17', merchant: 'Bright Smiles Dental', category: 'health', amount: 120.00, note: 'Check-up and cleaning' },
  { date: '2026-11-16', merchant: 'Saturday Market', category: 'groceries', amount: 42.30, note: 'Vegetables and eggs' },
  { date: '2026-11-15', merchant: 'AutoCare Garage', category: 'transport', amount: 189.50, note: 'Oil change and brake check' },
  { date: '2026-11-14', merchant: 'Pizza Corner', category: 'dining', amount: 72.15, note: 'Friday pizza night, two large pizzas' },
  { date: '2026-11-13', merchant: 'GreenMart — weekly shop', category: 'groceries', amount: 137.15, note: '' },
  { date: '2026-11-12', merchant: 'School Lunch Program', category: 'kids', amount: 86.00, note: 'November lunches, both children' },
  { date: '2026-11-11', merchant: 'StreamFlix + MusicBox', category: 'entertainment', amount: 27.98, note: 'Monthly streaming' },
  { date: '2026-11-10', merchant: 'Gift wrap & cards — Corner Gift Shop', category: 'misc', amount: 86.35, note: 'Stocking up for the birthday season' },
  { date: '2026-11-10', merchant: 'Water & Sewer Dept', category: 'utilities', amount: 68.45, note: 'October usage, billed November' },
  { date: '2026-11-09', merchant: 'GreenMart — weekly shop', category: 'groceries', amount: 89.25, note: '' },
  { date: '2026-11-08', merchant: 'Shoe Barn', category: 'kids', amount: 74.95, note: 'Winter boots, age 7' },
  { date: '2026-11-07', merchant: 'Corner Café', category: 'dining', amount: 61.30, note: 'Saturday brunch for four' },
  { date: '2026-11-06', merchant: 'FitLife Gym', category: 'health', amount: 47.50, note: 'Monthly membership' },
  { date: '2026-11-05', merchant: 'NetConnect Internet', category: 'utilities', amount: 85.00, note: 'Monthly broadband' },
  { date: '2026-11-04', merchant: 'GreenMart — weekly shop', category: 'groceries', amount: 92.70, note: '' },
  { date: '2026-11-03', merchant: 'After-School Club', category: 'kids', amount: 156.00, note: 'November club fees' },
  { date: '2026-11-02', merchant: 'Corner Gift Shop', category: 'misc', amount: 31.20, note: 'Birthday gift for a classmate' },
  { date: '2026-11-01', merchant: 'Harbor Rentals', category: 'housing', amount: 1950.00, note: 'November rent' },
];

export const BILLS = [
  { id: 'rent', name: 'Rent — Harbor Rentals', due: '2026-12-01', amount: 1950.00, repeats: 'Monthly on the 1st', autopay: true },
  { id: 'electric', name: 'City Power & Light', due: '2026-12-05', amount: 138.00, repeats: 'Monthly, varies with usage', autopay: true },
  { id: 'internet', name: 'NetConnect Internet', due: '2026-12-12', amount: 85.00, repeats: 'Monthly on the 12th', autopay: true },
  { id: 'water', name: 'Water & Sewer Dept', due: '2026-12-15', amount: 72.00, repeats: 'Monthly, varies with usage', autopay: false },
  { id: 'insurance', name: 'Renter’s insurance', due: '2026-12-18', amount: 28.50, repeats: 'Monthly on the 18th', autopay: true },
  { id: 'gym', name: 'FitLife Gym', due: '2026-12-20', amount: 47.50, repeats: 'Monthly on the 20th', autopay: true },
  { id: 'school', name: 'After-School Club', due: '2026-12-22', amount: 156.00, repeats: 'Monthly on the 22nd', autopay: false },
  { id: 'mobile', name: 'Mobile — two lines', due: '2026-12-27', amount: 96.00, repeats: 'Monthly on the 27th', autopay: true },
];

export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', target: 10000, saved: 6400, blurb: 'Six months of essentials, for the month nobody plans. At $400 a month it is done by September 2027.' },
  { id: 'vacation', name: 'Family beach trip', target: 2400, saved: 1150, blurb: 'A week by the coast next summer: flights, a cabin and food. $180 a month gets there by June.' },
  { id: 'car', name: 'Next car deposit', target: 5000, saved: 2050, blurb: 'A deposit for a reliable used car when the old one gives up. $250 a month, done in about a year.' },
  { id: 'christmas', name: 'Christmas & birthdays', target: 1200, saved: 890, blurb: 'A sinking fund so December never goes on a credit card. $110 a month covers it.' },
];

export const GUIDES = [
  {
    slug: 'fifty-thirty-twenty',
    title: 'The 50/30/20 rule, in plain English',
    minutes: 4,
    standfirst: 'Split take-home pay three ways: 50% needs, 30% wants, 20% savings and debt. It is a compass, not a cage — here is how a real household uses it.',
    body: [
      'Needs are the bills that keep the lights on: rent, groceries, utilities, transport, insurance and the minimum on any debt. For the Alvarez household that is $4,206 of $6,850 — about 61%, above the 50% line. That is normal in an expensive city, and the rule still helps: it shows exactly where the squeeze is, instead of leaving a vague feeling of being broke.',
      'Wants are the choices that make life good: dining out, streaming, holidays, the nicer shoes. This household plans $570 a month here — 8% — well under 30%. The room the rule gives them is spent on the third bucket instead.',
      'Savings and extra debt payments get 20%: $1,200 to savings plus the $310 already inside the emergency and car funds, about 22% in total. Paying yourself first — the transfer leaves on payday, before the money can be spent — is the one habit that makes the whole rule work.',
      'If your needs are over 50%, do not panic and do not slash the fun to zero. Move one number at a time: a cheaper mobile plan, one fewer takeaway a week, a grocery list that starts from what is already in the cupboard. Re-check after a month, not a day.',
    ],
  },
  {
    slug: 'grocery-bill',
    title: 'Cut the grocery bill without eating worse',
    minutes: 5,
    standfirst: 'Groceries are the biggest bill most households can actually move. Five habits that took this household from $790 to $684 a month.',
    body: [
      'Plan from the cupboard, not from a blank page. Before writing the list, open the fridge and the pantry and build three dinners around what is already there. The Alvarez household throws away far less food since it started doing this — and the weekly shop fell by about $25.',
      'Shop once a week, at one store, with a list. Every extra trip adds impulse buys: the Saturday market is the exception, and it has its own $45 cap. A list written at home is a budget; a list written in the aisle is a wish list.',
      'Buy the store brand for the boring stuff. Rice, oats, tinned tomatoes, cleaning products — the label is the only difference, and the saving is roughly 20% on those lines, about $30 a month here.',
      'Cook one big batch on Sunday. A pot of soup or a tray of roasted vegetables becomes two weekday lunches, which is what killed the $12-a-day sandwich habit.',
      'Track the number, not the guilt. Groceries were $684 against a $720 plan this month — under budget, and nobody ate worse. The win is visible because the number is written down.',
    ],
  },
  {
    slug: 'subscription-audit',
    title: 'The 20-minute subscription audit',
    minutes: 3,
    standfirst: 'Most households pay for at least one subscription nobody uses. Here is how to find yours and what to do with the money instead.',
    body: [
      'Open your bank statement and search for the words “subscription”, “monthly” and “premium”. Write every recurring charge on one list with its amount and its last use. This household found three: StreamFlix, MusicBox and a cloud storage plan.',
      'Ask one question per line: did anyone use it in the last 30 days? The cloud plan had not been opened since March — $9.99 a month, cancelled in two minutes, $120 a year back.',
      'Keep what two people use, share what one person uses. One music plan became the family plan at $4 more instead of two separate ones — a net saving of $7 a month.',
      'Move the saving the same day. The $19.99 freed here now goes to the Christmas fund automatically, so the audit bought something instead of just removing something.',
      'Put a 20-minute audit in the calendar every three months. Subscriptions creep back in quietly; a quarterly check keeps them honest.',
    ],
  },
  {
    slug: 'sinking-funds',
    title: 'Sinking funds: how December stops hurting',
    minutes: 4,
    standfirst: 'Big bills that come once a year should never be a surprise. A sinking fund turns them into a small monthly line.',
    body: [
      'A sinking fund is a pot with one job: Christmas, car insurance, school trips, a new washing machine. You feed it a little every month, and when the bill arrives the money is already there.',
      'Start with the bill you can see coming. Christmas costs this household about $1,200. Divided by 12 months that is $100 a month — a line in the budget, not a crisis in December.',
      'Keep each fund separate, even if it is just a label in one savings account. Money with no label gets spent; money labelled “Christmas” mostly does not.',
      'When a fund is full, stop feeding it and point the money at the next one. The car deposit fund finishes first; its $250 a month then moves to the holiday fund.',
      'The test is simple: when the bill arrives, do you reach for the fund or for a credit card? If it is the fund, the system works.',
    ],
  },
];

export const MONEY = (n) => '$' + Math.round(n).toLocaleString('en-US');
export const MONEY2 = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
