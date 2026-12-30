// Canadian tax and RRSP calculations: pure functions over constants/tax-2026.js.
import { RRSP_2026, TAX_2026 } from '../constants/tax-2026.js';

// ---------- Province resolution ----------
// Normalize a bracket list so it's safe to use after a JSON round-trip: the open-ended top
// bracket's `upTo` is Infinity, but JSON.stringify turns Infinity into null, so coerce any
// null/missing `upTo` back to Infinity and force the final bracket to be open-ended.
export function normalizeBrackets(brackets) {
  const out = brackets.map((b) => ({ upTo: b.upTo == null ? Infinity : Number(b.upTo) || 0, rate: Number(b.rate) || 0 }));
  if (out.length) out[out.length - 1].upTo = Infinity;
  return out;
}

// Brackets in ascending order, with the open-ended top one last.
export function sortBrackets(brackets) {
  return normalizeBrackets([...brackets].sort((a, b) => a.upTo - b.upTo));
}

// Resolved provincial tax data for a province `code`, with optional user `overrides`
// (`{ brackets?, bpa?, creditRate? }`) merged on top of the built-in defaults. Falls back to
// the default province when the code is unknown, so the calc always has real numbers to work
// with. Also resolves the national CPP/EI numbers, which Quebec replaces with its own.
export function provinceData(code, overrides) {
  const provinces = TAX_2026.provinces;
  const resolvedCode = isProvince(code) ? code : TAX_2026.defaultProvince;
  const base = provinces[resolvedCode];
  const o = overrides || {};
  return {
    code: resolvedCode,
    name: base.name,
    brackets: Array.isArray(o.brackets) && o.brackets.length ? normalizeBrackets(o.brackets) : base.brackets,
    bpa: o.bpa != null ? Number(o.bpa) || 0 : base.bpa,
    creditRate: o.creditRate != null ? Number(o.creditRate) || 0 : base.creditRate,
    federalAbatement: base.federalAbatement ?? 0,
    cpp: { ...TAX_2026.cpp, ...base.cpp },
    ei: { ...TAX_2026.ei, ...base.ei },
    qpip: base.qpip ?? { rate: 0, maxInsurable: 0 },
  };
}

export function isProvince(code) {
  return Object.hasOwn(TAX_2026.provinces, code);
}

// Selector list: [{ code, name }, ...] in definition order.
export function listProvinces() {
  return Object.entries(TAX_2026.provinces).map(([code, p]) => ({
    code,
    name: p.name,
  }));
}

export function progressiveTax(income, brackets) {
  let tax = 0;
  let lower = 0;
  for (const { upTo, rate } of brackets) {
    if (income <= lower) break;
    const taxable = Math.min(income, upTo) - lower;
    tax += taxable * rate;
    lower = upTo;
  }
  return tax;
}

// Tax after the (non-refundable) Basic Personal Amount credit. The federal one also applies
// Quebec's abatement. Every calculation below goes through these two.
export function federalTaxOn(income, prov) {
  const { federal } = TAX_2026;
  return Math.max(0, progressiveTax(income, federal.brackets) - federal.bpa * federal.creditRate) * (1 - prov.federalAbatement);
}

export function provincialTaxOn(income, prov) {
  return Math.max(0, progressiveTax(income, prov.brackets) - prov.bpa * prov.creditRate);
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

// Estimated RRSP room for a salary, ignoring unused room from past years.
export function rrspRoom(salary) {
  return Math.min(salary * RRSP_2026.rate, RRSP_2026.dollarLimit);
}

// Dollar value of an employer RRSP match on the employee's own contribution.
//   rate      — match rate as a percent (e.g. 50 = $0.50 per $1 contributed)
//   capType   — 'none' (match indefinitely), 'dollar' (cap the match $), or
//               'salaryPct' (only contributions up to capValue% of salary are matchable)
//   capValue  — dollars when capType==='dollar', percent-of-salary when 'salaryPct'
// Returns 0 when disabled or when inputs are missing/zero.
export function employerMatchAmount(salary, employeeContribution, config = {}) {
  if (!config.enabled) return 0;
  const s = Math.max(0, Number(salary) || 0);
  const contrib = Math.max(0, Number(employeeContribution) || 0);
  const rate = Math.max(0, Number(config.rate) || 0) / 100;

  // Only contributions up to capValue% of salary earn a match, if that cap is selected.
  const eligible =
    config.capType === 'salaryPct'
      ? Math.min(contrib, s * (Math.max(0, Number(config.capValue) || 0) / 100))
      : contrib;

  let match = eligible * rate;
  if (config.capType === 'dollar') match = Math.min(match, Math.max(0, Number(config.capValue) || 0));
  return match;
}

// Returns a full annual breakdown for a gross employment salary.
// `enabled` toggles whether each deduction is applied (unchecked => 0, raising net); its keys
// are federal/provincial/cpp/ei. `province` is resolved provincial data (from provinceData);
// when omitted, the default province is used so the function still works standalone.
// `rrspContribution` is deducted from taxable income before federal/provincial tax (CRA rule);
// it does NOT reduce CPP/EI, which are based on pensionable/insurable earnings, not
// taxable income. The contribution itself is also subtracted from `net`, since that
// money leaves the paycheque for a registered account rather than landing as cash.
//
// `employerMatch` is an optional { amount, deductible, reducesNet } object for an employer
// RRSP top-up (amount from employerMatchAmount()). Two user-controlled toggles decide how
// it flows through:
//   deductible  — when true, the match also lowers taxable income (more tax savings); when
//                 false it's tax-neutral (a taxable benefit offset by its own deduction).
//   reducesNet  — when true the match is treated as coming out of pay (lowers net cash like
//                 your own contribution); when false it's the employer's money and net cash
//                 is untouched. Either way it counts toward `totalRrsp`.
export function computeTax(salary, enabled = {}, rrspContribution = 0, employerMatch = {}, province) {
  const on = { federal: true, provincial: true, cpp: true, ei: true, ...enabled };
  const s = Math.max(0, Number(salary) || 0);
  const rrsp = Math.max(0, Number(rrspContribution) || 0);
  const match = Math.max(0, Number(employerMatch.amount) || 0);
  const matchDeductible = !!employerMatch.deductible;
  const matchReducesNet = !!employerMatch.reducesNet;
  const totalRrsp = rrsp + match;
  const prov = province || provinceData(TAX_2026.defaultProvince);
  const { cpp, ei, qpip } = prov;

  const deductibleRrsp = rrsp + (matchDeductible ? match : 0);
  const taxableIncome = Math.max(0, s - deductibleRrsp);

  const federalTax = on.federal ? federalTaxOn(taxableIncome, prov) : 0;
  const provincialTax = on.provincial ? provincialTaxOn(taxableIncome, prov) : 0;

  const federalTaxNoRrsp = on.federal ? federalTaxOn(s, prov) : 0;
  const provincialTaxNoRrsp = on.provincial ? provincialTaxOn(s, prov) : 0;
  const rrspTaxSavings = federalTaxNoRrsp + provincialTaxNoRrsp - (federalTax + provincialTax);

  const cppBase = clamp(s - cpp.exemption, 0, cpp.ympe - cpp.exemption) * cpp.rate;
  const cpp2 = clamp(s - cpp.ympe, 0, cpp.cpp2Ceiling - cpp.ympe) * cpp.cpp2Rate;
  const cppTotal = on.cpp ? cppBase + cpp2 : 0;

  const eiPremium = on.ei
    ? Math.min(Math.min(s, ei.maxInsurable) * ei.rate, ei.maxPremium) + Math.min(s, qpip.maxInsurable) * qpip.rate
    : 0;

  const totalTax = federalTax + provincialTax;
  const totalDeductions = totalTax + cppTotal + eiPremium;
  const net = s - totalDeductions - rrsp - (matchReducesNet ? match : 0);

  return {
    gross: s,
    taxableIncome,
    federalTax,
    provincialTax,
    totalTax,
    cpp: cppTotal,
    ei: eiPremium,
    totalDeductions,
    rrspContribution: rrsp,
    employerMatch: match,
    matchReducesNet,
    totalRrsp,
    deductibleRrsp, // your contribution, plus the match when it's deductible
    rrspTaxSavings,
    net,
    effectiveRate: s ? totalDeductions / s : 0,
  };
}

// ---------- Bracket-math explainers (for hover tooltips showing "how we got this number") ----------

// Line-by-line bracket math for a progressive tax calc, e.g. "$0–$58,523 @ 14% = $8,193",
// one line per bracket actually reached by `income`.
export function explainProgressiveTax(income, brackets) {
  const lines = [];
  let lower = 0;
  for (const { upTo, rate } of brackets) {
    if (income <= lower) break;
    const taxable = Math.min(income, upTo) - lower;
    const amount = taxable * rate;
    const upper = upTo === Infinity ? '∞' : '$' + Math.round(upTo).toLocaleString();
    lines.push(`$${Math.round(lower).toLocaleString()}–${upper} @ ${(rate * 100).toFixed(1)}% = $${amount.toFixed(0)}`);
    lower = upTo;
  }
  return lines;
}

// Combined federal+provincial tax on a taxable income, after the (non-refundable) Basic
// Personal Amount credit — i.e. exactly what computeTax charges. The marginal-rate and
// RRSP-savings helpers below derive everything from this so they can't drift from the real
// calc. `province` is resolved provincial data (defaults to the default province).
export function taxAfterCredits(income, province) {
  const prov = province || provinceData(TAX_2026.defaultProvince);
  return federalTaxOn(income, prov) + provincialTaxOn(income, prov);
}

// Yearly tax saved by deducting `contribution` from `income`.
export function taxSavedBy(contribution, income, province) {
  return taxAfterCredits(income, province) - taxAfterCredits(income - contribution, province);
}

// The combined federal+provincial marginal rate that applies to the next dollar of taxable
// income. Each jurisdiction's rate is 0 below its BPA: the credit fully offsets bracket tax
// there, so a dollar of income (or RRSP deduction) in that band changes tax by nothing. This
// relies on creditRate == lowest-bracket rate (true for the built-in data), which makes the
// break-even income == the BPA.
export function marginalRate(taxableIncome, province) {
  const { federal } = TAX_2026;
  const prov = province || provinceData(TAX_2026.defaultProvince);
  const fedRate = taxableIncome <= federal.bpa
    ? 0
    : (federal.brackets.find((b) => taxableIncome <= b.upTo) || federal.brackets[federal.brackets.length - 1]).rate * (1 - prov.federalAbatement);
  const provRate = taxableIncome <= prov.bpa
    ? 0
    : (prov.brackets.find((b) => taxableIncome <= b.upTo) || prov.brackets[prov.brackets.length - 1]).rate;
  return { federal: fedRate, provincial: provRate, combined: fedRate + provRate };
}

// Federal+provincial rate-change points below `taxableIncome`, nearest first — where the
// combined marginal rate steps down as taxable income decreases. Includes each BPA, since the
// rate drops to 0 below it (see marginalRate), not just the bracket boundaries.
export function bracketBreakpointsBelow(taxableIncome, province) {
  const { federal } = TAX_2026;
  const prov = province || provinceData(TAX_2026.defaultProvince);
  const all = [...federal.brackets, ...prov.brackets]
    .map((b) => b.upTo)
    .concat(federal.bpa, prov.bpa)
    .filter((v) => v !== Infinity && v < taxableIncome);
  return [...new Set(all)].sort((a, b) => b - a);
}

// Splits `contribution` wherever it crosses into a lower bracket: [{ amount, rate }, ...], in the
// order the dollars come off `income`.
export function contributionSlices(contribution, income, province) {
  const after = income - contribution;
  const edges = [income, ...bracketBreakpointsBelow(income, province).filter((edge) => edge > after), after];
  return edges.slice(0, -1).map((top, i) => ({ amount: top - edges[i + 1], rate: marginalRate(top, province).combined }));
}

// RRSP "fill the bracket" guidance: a contribution reduces taxable income from the top, so
// it's worth the *current* marginal rate only until taxable income crosses the next bracket
// boundary down — past that, further contributions save at a lower rate. This is the same
// logic as the RRSP strategies screen's deduction-timing tip (taxoptimize.ca): a contribution's value depends
// on the marginal rate it displaces, so "filling" the current bracket first maximizes the
// average rate of the deduction. `province` is resolved provincial data.
export function rrspOptimalAdvice(salary, currentContribution, province) {
  const s = Math.max(0, Number(salary) || 0);
  const contributed = Math.max(0, Number(currentContribution) || 0);
  const prov = province || provinceData(TAX_2026.defaultProvince);
  const room = rrspRoom(s);
  const roomRemaining = Math.max(0, room - contributed);
  const taxableIncome = Math.max(0, s - contributed);

  const rate = marginalRate(taxableIncome, prov);
  const [nextBreakpoint = 0] = bracketBreakpointsBelow(taxableIncome, prov);
  const amountAtCurrentRate = Math.max(0, taxableIncome - nextBreakpoint);
  const recommendedTopUp = Math.min(amountAtCurrentRate, roomRemaining);

  return {
    room,
    roomRemaining,
    marginalRate: rate.combined,
    marginalRateFederal: rate.federal,
    marginalRateProvincial: rate.provincial,
    amountAtCurrentRate,
    recommendedTopUp,
    // Exact tax difference rather than topUp × rate, so it stays correct even if the top-up
    // spans a bracket boundary and/or the BPA's 0% band.
    estimatedSavingsOnTopUp: taxSavedBy(recommendedTopUp, taxableIncome, prov),
  };
}

// Suggests an employee RRSP contribution under one of three strategies, all bounded by the
// estimated RRSP room (which an employer match also consumes, so own + match <= room):
//   'fullRoom'    — contribute as much as room allows.
//   'maxSavings'  — contribute until an extra deductible dollar saves no tax (taxable income
//                   reaches the lower BPA), capped at room. Captures the most total tax saved.
//   'fillBracket' — reduce taxable income only to the next rate-step below current gross,
//                   keeping the per-dollar savings rate at the top marginal rate.
// `matchConfig` is the employer-match config (see employerMatchAmount); pass a disabled/empty
// config when there's no match. `province` is resolved provincial data. Returns the
// employee's own annual contribution.
export function maxRrspContribution(salary, strategy, matchConfig = {}, province) {
  const s = Math.max(0, Number(salary) || 0);
  if (s <= 0) return 0;
  const prov = province || provinceData(TAX_2026.defaultProvince);
  const room = rrspRoom(s);

  // Largest own contribution keeping own + employer match within `room`. own + match(own) is
  // non-decreasing in own, so binary-search the ceiling.
  const bisect = (predicate, hi) => {
    let lo = 0;
    for (let i = 0; i < 50; i++) {
      const mid = (lo + hi) / 2;
      if (predicate(mid)) lo = mid;
      else hi = mid;
    }
    return lo;
  };
  const roomCap = bisect((own) => own + employerMatchAmount(s, own, matchConfig) <= room, room);

  if (strategy === 'fullRoom') return Math.floor(roomCap);

  // Own contribution bringing the *deductible* total (own + the match if it's deductible) to
  // `targetDeductible`, i.e. taxable income down to `s - targetDeductible`, clamped to room.
  const ownForDeductible = (targetDeductible) =>
    bisect((own) => own + (matchConfig.deductible ? employerMatchAmount(s, own, matchConfig) : 0) <= targetDeductible, roomCap);

  if (strategy === 'maxSavings') {
    const minBpa = Math.min(TAX_2026.federal.bpa, prov.bpa);
    return Math.floor(ownForDeductible(Math.max(0, s - minBpa)));
  }

  // 'fillBracket'
  const [nextBreakpoint = 0] = bracketBreakpointsBelow(s, prov);
  return Math.floor(ownForDeductible(Math.max(0, s - nextBreakpoint)));
}
