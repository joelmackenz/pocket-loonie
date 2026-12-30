export const OPTION_COLORS = { a: '#2563eb', b: '#16a34a' };

export const DEFAULT_OPTIONS = {
  a: { start: 0, monthly: 500, years: 10, returnType: 'guaranteed', rate: 4.5, low: 3, expected: 7, high: 10 },
  b: { start: 0, monthly: 250, years: 10, returnType: 'range', rate: 5, low: 3, expected: 7, high: 10 },
};

export const MAX_YEARS = 60;

/** What each scenario is called in the summaries. */
export const SCENARIO_WORDS = { guaranteed: 'guaranteed', low: 'pessimistic', expected: 'expected', high: 'optimistic' };

/** Share of take-home pay to start from when the budget has no savings segments. */
export const FALLBACK_SAVINGS_SHARE = 0.2;

export const RETURN_TYPES = { guaranteed: 'Guaranteed', range: 'Range' };
