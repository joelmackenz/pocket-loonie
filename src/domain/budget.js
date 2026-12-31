// Budget calculations: pure functions over the saved budget (see DEFAULT_BUDGET).
import { DEFAULT_TEMPLATES, PERIODS, RRSP_PERIODS, STARTER_TEMPLATE, TAX_GROUP, UNALLOCATED_COLOR } from '../constants/budget.js';
import { computeTax, employerMatchAmount, isProvince, provinceData } from './tax.js';

/** The budget's province, including any rates the user edited. */
export function budgetProvince({ province, provinceOverrides }) {
  return provinceData(province, provinceOverrides?.[province]);
}

/** Full tax breakdown for a budget, or for a different RRSP contribution on the same budget. */
export function budgetTax(budget, contribution = budget.rrspContribution) {
  const { salary, taxesEnabled, cppEnabled, eiEnabled, employerMatch = {} } = budget;
  return computeTax(salary, { federal: taxesEnabled, provincial: taxesEnabled, cpp: cppEnabled, ei: eiEnabled }, contribution, {
    amount: employerMatchAmount(salary, contribution, employerMatch),
    deductible: employerMatch.deductible,
    reducesNet: employerMatch.reducesNet,
  }, budgetProvince(budget));
}

// ---------- Time period ----------
/** Whether the period's length depends on counting work days or calendar days. */
export function hasTimeBasis(budget) {
  return typeof PERIODS[budget.currentPeriod].divisor === 'object';
}

/** What to divide a yearly amount by to get the selected period's amount. */
export function periodDivisor(budget) {
  const { divisor } = PERIODS[budget.currentPeriod];
  return hasTimeBasis(budget) ? divisor[budget.timeBasis] : divisor;
}

// ---------- Segments (amounts are yearly) ----------
// Amounts set by percentage aren't rounded to whole dollars, or 100% could add up to more than the total.
export function subsTotal(seg) {
  return (seg.subsegments || []).reduce((sum, sub) => sum + (Number(sub.amount) || 0), 0);
}

// A segment's effective amount. When sub-segments exist, it's the larger of the user-set
// parent total and the actual sum of named subs (the remainder goes to "Unallocated").
export function segmentAmount(seg) {
  return Math.max(Number(seg.amount) || 0, subsTotal(seg));
}

export function unallocatedIn(seg) {
  return Math.round(segmentAmount(seg) - subsTotal(seg)); // under half a dollar is only rounding
}

export function allocated(segments) {
  return segments.reduce((sum, seg) => sum + segmentAmount(seg), 0);
}

// Shrinks amounts in proportion so they add up to `total`, if they're over it.
export function shrinkToFit(amounts, total) {
  const before = amounts.reduce((sum, amount) => sum + amount, 0);
  return before > total ? amounts.map((amount) => amount * (total / before)) : amounts;
}

/**
 * `seg` with a new total. Below the sum of its sub-segments, they shrink in proportion to fit,
 * scaled from `subAmounts`: what they were when the edit began. That way typing "500" (which
 * passes through 5 and 50) doesn't wear them down along the way.
 */
export function resizeSegment(seg, amount, subAmounts) {
  if (!seg.subsegments?.length) return { ...seg, amount };
  const resized = shrinkToFit(subAmounts, amount);
  return { ...seg, amount, subsegments: seg.subsegments.map((sub, j) => ({ ...sub, amount: resized[j] })) };
}

/** `seg` with sub-segment `j` changed. The total grows if its sub-segments now add up to more. */
export function editSubsegment(seg, j, patch) {
  const edited = { ...seg, subsegments: seg.subsegments.with(j, { ...seg.subsegments[j], ...patch }) };
  return { ...edited, amount: segmentAmount(edited) };
}

/** `hex` (#rrggbb) mixed with white. `share` is how much white, from 0 to 1. */
function lighten(hex, share) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `#${channels.map((c) => Math.round(c + (255 - c) * share).toString(16).padStart(2, '0')).join('')}`;
}

/** `seg` in a new color. Its first sub-segment gets the same color, and the rest evenly spaced, ever lighter shades. */
export function recolorSegment(seg, color) {
  if (!seg.subsegments?.length) return { ...seg, color };
  return { ...seg, color, subsegments: seg.subsegments.map((sub, j) => ({ ...sub, color: lighten(color, j / seg.subsegments.length) })) };
}

// Converts a template's `pct`/`pctOf` segments into plain dollar amounts against the given
// tax breakdown (and a sub-segment's `pct` into a share of its *parent's* resolved amount).
// Segments/sub-segments that already carry a fixed `amount` pass through as-is. Output never
// contains `pct`/`pctOf`, so saved/user templates stay dollar-snapshotted.
export function resolveTemplate(templateSegs, t) {
  return templateSegs.map((s) => {
    const amount = s.pct != null ? (s.pctOf === 'gross' ? t.gross : t.net) * (s.pct / 100) : s.amount;
    const subsegments = s.subsegments?.map((sub) => ({
      name: sub.name,
      color: sub.color,
      amount: sub.pct != null ? amount * (sub.pct / 100) : sub.amount,
    }));
    return {
      name: s.name,
      color: s.color,
      category: s.category || '',
      amount: subsegments ? subsegments.reduce((sum, sub) => sum + sub.amount, 0) : amount,
      ...(subsegments ? { subsegments } : {}),
    };
  });
}

export function starterSegments(budget) {
  return resolveTemplate(DEFAULT_TEMPLATES[STARTER_TEMPLATE], budgetTax(budget));
}

// ---------- Pie ----------
// Gross salary split into taxes, segments and what's left of take-home pay, in yearly amounts.
// The RRSP contribution is intentionally left out: it's accounted for in the tax table.
export function pieSlices(budget, t) {
  const slices = [];
  if (t.totalDeductions > 0) slices.push({ ...TAX_GROUP, amount: t.totalDeductions });

  budget.segments.forEach((seg) => {
    if (budget.chartDetail !== 'sub' || !seg.subsegments?.length) {
      slices.push({ label: seg.name, amount: segmentAmount(seg), color: seg.color });
      return;
    }
    seg.subsegments.forEach((sub) => {
      slices.push({ label: `${seg.name}: ${sub.name}`, amount: Number(sub.amount) || 0, color: sub.color });
    });
    const rest = unallocatedIn(seg);
    if (rest > 0) slices.push({ label: `${seg.name}: Unallocated`, amount: rest, color: UNALLOCATED_COLOR });
  });

  const rest = t.net - allocated(budget.segments);
  // See-through (the 66), so it suits light and dark.
  if (rest > 0.001) slices.push({ label: 'Unallocated take-home', amount: rest, color: `${UNALLOCATED_COLOR}66` });
  return slices;
}

/** Percent of deductible RRSP dollars that comes back as tax savings. */
export function rrspReturnPct(t) {
  // Base the percentage on the rounded dollar figures we actually display, so
  // the shown $3,705 / $10,000 reads as 37.1% rather than 37.0% from a raw
  // unrounded savings value like 3704.6.
  return t.deductibleRrsp > 0 ? (Math.round(t.rrspTaxSavings) / Math.round(t.deductibleRrsp)) * 100 : 0;
}

// ---------- Saved or imported data ----------
// Edited tax rates come from a file or storage, and malformed brackets would crash the tax math.
function isOverride(override) {
  const isAmount = (value) => Number.isFinite(value) && value >= 0;
  const isBracket = (b) => b && isAmount(b.rate) && (b.upTo == null || isAmount(b.upTo) || b.upTo === Infinity);
  if (!override || typeof override !== 'object') return false;
  const { brackets, bpa, creditRate } = override;
  return (brackets == null || (Array.isArray(brackets) && brackets.every(isBracket)))
    && (bpa == null || isAmount(bpa))
    && (creditRate == null || isAmount(creditRate));
}

/** `budget` with every valid field from `saved` copied over it; anything else is ignored. */
export function mergeBudget(budget, saved) {
  const isObject = (value) => value && typeof value === 'object';
  const merged = { ...budget };
  if (saved.salary != null) merged.salary = saved.salary;
  if (saved.rrspContribution != null) merged.rrspContribution = saved.rrspContribution;
  if (saved.rrspUnusedRoom != null) merged.rrspUnusedRoom = saved.rrspUnusedRoom;
  if (Object.hasOwn(RRSP_PERIODS, saved.rrspPeriod)) merged.rrspPeriod = saved.rrspPeriod;
  if (Array.isArray(saved.segments)) merged.segments = saved.segments;
  if (typeof saved.taxesEnabled === 'boolean') merged.taxesEnabled = saved.taxesEnabled;
  if (typeof saved.cppEnabled === 'boolean') merged.cppEnabled = saved.cppEnabled;
  if (typeof saved.eiEnabled === 'boolean') merged.eiEnabled = saved.eiEnabled;
  if (isObject(saved.employerMatch)) merged.employerMatch = { ...budget.employerMatch, ...saved.employerMatch };
  if (Object.hasOwn(PERIODS, saved.currentPeriod)) merged.currentPeriod = saved.currentPeriod;
  if (['work', 'calendar'].includes(saved.timeBasis)) merged.timeBasis = saved.timeBasis;
  if (isObject(saved.sliceVisibility)) merged.sliceVisibility = saved.sliceVisibility;
  if (['dollars', 'percent'].includes(saved.segmentUnit)) merged.segmentUnit = saved.segmentUnit;
  if (['category', 'sub'].includes(saved.chartDetail)) merged.chartDetail = saved.chartDetail;
  if (isProvince(saved.province)) merged.province = saved.province;
  if (isObject(saved.provinceOverrides)) {
    merged.provinceOverrides = Object.fromEntries(
      Object.entries(saved.provinceOverrides).filter(([code, override]) => isProvince(code) && isOverride(override)),
    );
  }
  return merged;
}
