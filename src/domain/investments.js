// Investment growth calculations: pure functions, no page or storage access.
import { FALLBACK_SAVINGS_SHARE } from '../constants/investments.js';
import { budgetTax } from './budget.js';

const MONTHS_PER_YEAR = 12;

// Future value of a starting lump sum P plus a fixed monthly contribution C, at a constant
// annual return compounded monthly, with contributions made at the end of each month (an
// ordinary annuity). `annualRatePct` is a percent (e.g. 4.5); `years` need not be whole.
//   i  = monthly rate = annualRate / 12
//   n  = months = years * 12
//   FV = P·(1+i)^n + C·((1+i)^n − 1)/i        (i === 0 ⇒ P + C·n)
export function futureValue(P, C, annualRatePct, years) {
  const i = (Number(annualRatePct) || 0) / 100 / MONTHS_PER_YEAR;
  const n = Math.round((Number(years) || 0) * MONTHS_PER_YEAR);
  const p = Math.max(0, Number(P) || 0);
  const c = Math.max(0, Number(C) || 0);
  if (i === 0) return p + c * n;
  const growth = Math.pow(1 + i, n);
  return p * growth + c * ((growth - 1) / i);
}

// Total of your own money put in over the horizon (what you'd have with a 0% return).
export function totalContributed(P, C, years) {
  const n = Math.round((Number(years) || 0) * MONTHS_PER_YEAR);
  return Math.max(0, Number(P) || 0) + Math.max(0, Number(C) || 0) * n;
}

// Each return an option could get: one for a guaranteed rate, three for a range.
export function scenarios(option) {
  const contributed = totalContributed(option.start, option.monthly, option.years);
  const keys = option.returnType === 'guaranteed' ? ['guaranteed'] : ['low', 'expected', 'high'];
  return keys.map((key) => {
    const rate = key === 'guaranteed' ? option.rate : option[key];
    const value = futureValue(option.start, option.monthly, rate, option.years);
    return { key, rate, years: option.years, contributed, futureValue: value, extra: value - contributed };
  });
}

/** The scenario with the most extra income; the first one wins a tie. */
export function bestScenario(list) {
  return list.reduce((best, scenario) => (scenario.extra > best.extra ? scenario : best));
}

/** `options` with Planning's answers filled in on option A. */
export function applyPlanning(options, answers) {
  return { ...options, a: { ...options.a, ...answers, returnType: 'guaranteed' } };
}

// A starting monthly contribution taken from the saved budget: its "savings" segments, or a share
// of take-home pay when there are none. Returns { monthly, note }, or null when there's no budget.
export function seedFromBudget(budget) {
  if (budget?.salary == null) return null;

  const savings = (budget.segments ?? [])
    .filter((segment) => segment.category === 'savings')
    .reduce((sum, segment) => sum + (Number(segment.amount) || 0), 0);
  if (savings > 0) {
    return { monthly: Math.round(savings / MONTHS_PER_YEAR), note: 'Seeded from your Savings budget — editable.' };
  }

  const { net } = budgetTax({ ...budget, taxesEnabled: true });
  if (net <= 0) return null;
  return {
    monthly: Math.round((net * FALLBACK_SAVINGS_SHARE) / MONTHS_PER_YEAR),
    note: `Seeded from ${FALLBACK_SAVINGS_SHARE * 100}% of your net take-home — editable.`,
  };
}
