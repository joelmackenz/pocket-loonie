import { TAX } from './tax-rates.js';

export const SEGMENT_COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#9333ea', '#0891b2', '#db2777', '#65a30d'];

// Ready-made colors for the main categories, used in order.
export const COLOR_THEMES = {
  Classic: SEGMENT_COLORS,
  Pastel: ['#93c5fd', '#86efac', '#fcd34d', '#fca5a5', '#d8b4fe', '#67e8f9', '#f9a8d4', '#bef264'],
  Ocean: ['#0369a1', '#2dd4bf', '#6366f1', '#38bdf8', '#0f766e', '#818cf8', '#0891b2', '#a5b4fc'],
  Sunset: ['#dc2626', '#f59e0b', '#be185d', '#fb923c', '#7c3aed', '#f472b6', '#b45309', '#fcd34d'],
  Forest: ['#15803d', '#ca8a04', '#0f766e', '#a3e635', '#92400e', '#4ade80', '#65a30d', '#d6a35c'],
};

export const UNALLOCATED_COLOR = '#9ca3af';

// Federal and provincial tax, CPP and EI are switched on or off separately in the tax table, but
// share one slice in the pie.
export const TAX_GROUP = { label: 'Taxes, CPP & EI', color: '#64748b' };

// What the tax estimate covers, by province code.
export const TAX_NOTES = {
  default: 'CPP, CPP2 and EI. Leaves out low-income tax breaks from your province or territory.',
  BC: 'CPP, CPP2 and EI.',
  ON: "CPP, CPP2, EI and Ontario's health premium.",
  QC: 'QPP, QPP2, EI and QPIP. Leaves out low-income tax breaks from your province.',
};

// Period divisors from an annual figure. Day/hour/minute have two bases since "a day's pay"
// is ambiguous: work-basis assumes 260 8hr workdays/yr (2080 hrs, 40h x 52), calendar-basis
// spreads the salary over every day of the year regardless of whether you worked it.
// `short` is the unit suffix used in compact labels like "$1,200/mo".
export const PERIODS = {
  year: { menuLabel: 'Year', label: 'year', short: 'yr', divisor: 1 },
  month: { menuLabel: 'Month', label: 'month', short: 'mo', divisor: 12 },
  biweek: { menuLabel: '2 Weeks', label: '2 weeks', short: '2wk', divisor: 26 },
  week: { menuLabel: 'Week', label: 'week', short: 'wk', divisor: 52 },
  day: { menuLabel: 'Day', label: 'day', short: 'day', divisor: { work: 260, calendar: 365 } },
  hour: { menuLabel: 'Hour', label: 'hour', short: 'hr', divisor: { work: 2080, calendar: 8760 } },
  minute: { menuLabel: 'Minute', label: 'minute', short: 'min', divisor: { work: 124800, calendar: 525600 } },
};

export const TIME_BASES = { work: 'Work days', calendar: 'Calendar days' };

// How often an RRSP contribution can be entered, by key of PERIODS.
export const RRSP_PERIODS = { year: 'Annual', month: 'Monthly', biweek: 'Every 2 weeks' };

// Buttons that fill in an RRSP contribution, as a percent of gross salary.
export const RRSP_PERCENTS = [10, 15];

export const SEGMENT_UNITS = { dollars: '$', percent: '%' };

export const CHART_DETAILS = { category: 'By category', sub: 'By sub-category' };

// Default budget templates. Segments with `pct`/`pctOf` scale to the user's actual
// income at load time (wildandfreetools.com salary breakdown guide); segments with a
// plain `amount` are fixed annual dollars, used as-is. `subsegments` (optional) are an
// illustrative breakdown of a parent segment — their own `pct` is a share of the
// *parent's* resolved amount, not of gross/net.
export const DEFAULT_TEMPLATES = {
  '50/30/20 Budget': [
    {
      name: 'Needs',
      pct: 50,
      pctOf: 'net',
      category: '',
      color: '#2563eb',
      subsegments: [
        { name: 'Housing', pct: 50, color: '#3b82f6' },
        { name: 'Groceries', pct: 25, color: '#60a5fa' },
        { name: 'Utilities & bills', pct: 15, color: '#93c5fd' },
        { name: 'Transportation', pct: 10, color: '#bfdbfe' },
      ],
    },
    {
      name: 'Wants',
      pct: 30,
      pctOf: 'net',
      category: '',
      color: '#f59e0b',
      subsegments: [
        { name: 'Dining out', pct: 35, color: '#fbbf24' },
        { name: 'Entertainment', pct: 30, color: '#fcd34d' },
        { name: 'Shopping', pct: 35, color: '#fde68a' },
      ],
    },
    {
      name: 'Savings (TFSA/other)',
      pct: 20,
      pctOf: 'net',
      category: 'savings',
      color: '#16a34a',
      subsegments: [
        { name: 'Emergency fund', pct: 40, color: '#22c55e' },
        { name: 'Investing', pct: 60, color: '#4ade80' },
      ],
    },
  ],
  'Affordability Guide': [
    { name: 'Housing', pct: 28, pctOf: 'gross', category: 'housing', color: '#dc2626' },
    { name: 'Transportation', pct: 12, pctOf: 'gross', category: 'transportation', color: '#9333ea' },
    { name: 'Debt payments', pct: 10, pctOf: 'gross', category: 'debt', color: '#0891b2' },
    { name: 'Savings (TFSA/other)', pct: 20, pctOf: 'gross', category: 'savings', color: '#16a34a' },
  ],
  'Simple Split': [
    { name: 'Rent', amount: 18000, color: '#dc2626' },
    { name: 'Food', amount: 7000, color: '#16a34a' },
    { name: 'Fun', amount: 5000, color: '#9333ea' },
    { name: 'Savings', amount: 12000, color: '#2563eb' },
  ],
};

// Ways to pick an RRSP contribution; see maxRrspContribution in domain/tax.js.
export const RRSP_STRATEGIES = [
  { value: 'maxSavings', label: 'Maximum total tax saved', hint: 'Up to your full estimated RRSP room' },
  { value: 'fillBracket', label: 'Fill the current tax bracket', hint: 'Stops where your tax rate drops. Usually the highest percentage of your RRSP money back in tax savings.' },
];

// Limits on an employer's RRSP match; see employerMatchAmount in domain/tax.js.
export const MATCH_CAPS = [
  { value: 'none', label: 'No cap — match indefinitely', explanation: 'Every eligible dollar is matched, with no annual ceiling.' },
  { value: 'dollar', label: 'Cap the match at a dollar amount / yr', explanation: 'Maximum dollars the employer adds per year.' },
  { value: 'salaryPct', label: 'Match only contributions up to % of salary', explanation: 'Only your contributions up to this percent of salary earn the match.' },
];

export const STARTER_TEMPLATE = '50/30/20 Budget';

// A new user's budget, and every field that gets saved.
export const DEFAULT_BUDGET = {
  salary: 65000,
  rrspContribution: 0, // per year, whatever rrspPeriod is
  rrspPeriod: 'year', // a key of RRSP_PERIODS: how the contribution is typed in
  segments: null, // null until the user changes something; STARTER_TEMPLATE is shown meanwhile
  // The "what if I didn't pay this" switches. Quebec's are QPP, and EI with QPIP.
  taxesEnabled: true, // federal and provincial
  cppEnabled: true,
  eiEnabled: true,
  // See employerMatchAmount and computeTax in domain/tax.js.
  employerMatch: {
    enabled: false,
    rate: 50, // percent of the employee's own contribution
    capType: 'dollar', // 'none' | 'dollar' | 'salaryPct'
    capValue: 2000, // dollars (capType 'dollar') or percent of salary (capType 'salaryPct')
    reducesNet: false, // the employer's money by default, so it doesn't lower net cash
    deductible: true, // counts toward the RRSP deduction by default
  },
  currentPeriod: 'year',
  timeBasis: 'work', // 'work' | 'calendar'
  sliceVisibility: {}, // pie slice label -> shown or hidden
  segmentUnit: 'dollars', // 'dollars' | 'percent' (of take-home pay): how segment amounts are shown
  chartDetail: 'category', // 'category' = top-level segments, 'sub' = expand into sub-segments
  province: TAX.defaultProvince,
  provinceOverrides: {}, // edited tax rates by province code: { brackets?, bpa?, creditRate? }
};
