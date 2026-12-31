/** Whole dollars: $1,234 */
export const dollars = (n) => '$' + Math.round(Number(n) || 0).toLocaleString();

/** Whole dollars, with cents below $100: $1,234 or $12.50 */
export const money = (n) =>
  Math.abs(n) > 0 && Math.abs(n) < 100
    ? '$' + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : dollars(n);

/** A typed or calculated amount as a number, rounded to the cent */
export const toCents = (amount) => Math.round((Number(amount) || 0) * 100) / 100;

// Format a percentage to one decimal. JS floats store 37.05 as 37.04999…, so a
// plain toFixed(1) would truncate it to "37.0". We first snap to 5-decimal
// integer units to clear that noise, then round to tenths with integer math
// (avoiding another float divide) so 37.05 correctly rounds up to "37.1".
export const pct1 = (n) => {
  const micros = Math.round(n * 1e5); // value in 1e-5 units, float noise gone
  const tenths = Math.round(micros / 1e4); // round to one decimal, half-up
  return (tenths / 10).toFixed(1);
};
