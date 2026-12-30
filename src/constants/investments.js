/** Option A, before anything is entered. */
export const DEFAULT_OPTION = { start: 0, monthly: 500, years: 10, returnType: 'guaranteed', rate: 4.5, low: 3, expected: 7, high: 10 };

/** What each added option starts as. */
export const ADDED_OPTION = { start: 0, monthly: 250, years: 10, returnType: 'range', rate: 5, low: 3, expected: 7, high: 10 };

export const MAX_YEARS = 60;

/** One per option, in order, so there can be at most three. */
export const OPTION_NAMES = ['A', 'B', 'C'];

/** What each scenario is called in the summaries. */
export const SCENARIO_WORDS = { guaranteed: 'guaranteed', low: 'pessimistic', expected: 'expected', high: 'optimistic' };

/** Share of take-home pay to start from when the budget has no savings segments. */
export const FALLBACK_SAVINGS_SHARE = 0.2;

export const RETURN_TYPES = { guaranteed: 'Guaranteed', range: 'Range' };
