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
    employment: base.employment ?? 0,
    creditsPayroll: base.creditsPayroll ?? true,
    workerDeduction: base.workerDeduction ?? { rate: 0, max: 0 },
    surtax: base.surtax ?? [],
    relief: base.relief ?? { max: 0, shareOfPay: 0, from: 0, rate: 0 },
    healthPremium: base.healthPremium ?? [],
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

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

// CPP and EI on a salary (QPP, EI and QPIP in Quebec), and how they lower income tax: the enhanced
// part of CPP comes off taxable income, and the rest earns a credit along with EI.
export function payrollOn(salary, { cpp, ei, qpip }) {
  const pensionable = clamp(salary - cpp.exemption, 0, cpp.ympe - cpp.exemption);
  const cppTotal = pensionable * cpp.rate + clamp(salary - cpp.ympe, 0, cpp.cpp2Ceiling - cpp.ympe) * cpp.cpp2Rate;
  const baseCpp = pensionable * cpp.baseRate;
  const eiTotal = Math.min(Math.min(salary, ei.maxInsurable) * ei.rate, ei.maxPremium) + Math.min(salary, qpip.maxInsurable) * qpip.rate;
  return { salary, cpp: cppTotal, ei: eiTotal, enhancedCpp: cppTotal - baseCpp, credited: baseCpp + eiTotal };
}

// ---------- Income tax ----------
// `income` is taxable income and `pay` is payrollOn() for the salary behind it. Every calculation
// below goes through federalTaxOn and provincialPartsOn, so none can drift from the others.
export function federalCreditsOn(pay) {
  const { federal } = TAX_2026;
  return federal.bpa + pay.credited + Math.min(federal.employment, pay.salary);
}

function federalTaxOn(income, prov, pay) {
  const { federal } = TAX_2026;
  return Math.max(0, progressiveTax(income, federal.brackets) - federalCreditsOn(pay) * federal.creditRate) * (1 - prov.federalAbatement);
}

function workerDeductionOn(prov, pay) {
  return Math.min(pay.salary * prov.workerDeduction.rate, prov.workerDeduction.max);
}

// Provincial tax in the steps it's worked out in: basic + surtax − relief = incomeTax, then the
// health premium, which is charged separately.
function provincialPartsOn(income, prov, pay) {
  const taxable = Math.max(0, income - workerDeductionOn(prov, pay));
  const credits = prov.bpa + (prov.creditsPayroll ? pay.credited : 0) + Math.min(prov.employment, pay.salary);
  const basic = Math.max(0, progressiveTax(taxable, prov.brackets) - credits * prov.creditRate);
  const surtax = prov.surtax.reduce((sum, { over, rate }) => sum + Math.max(0, basic - over) * rate, 0);
  const { max, shareOfPay, from, rate } = prov.relief;
  const offered = Math.min(max, pay.salary * shareOfPay) - Math.max(0, income - from) * rate;
  const relief = clamp(offered, 0, basic + surtax);
  const premium = prov.healthPremium.reduce((sum, step) => sum + clamp((income - step.over) * step.rate, 0, step.max), 0);
  return { taxable, credits, basic, surtax, relief, premium, incomeTax: basic + surtax - relief };
}

function incomeTaxOn(income, prov, pay) {
  const { incomeTax, premium } = provincialPartsOn(income, prov, pay);
  return federalTaxOn(income, prov, pay) + incomeTax + premium;
}

// Estimated RRSP room for a salary, to the cent, ignoring unused room from past years.
export function rrspRoom(salary) {
  return Math.round(Math.min(salary * RRSP_2026.rate, RRSP_2026.dollarLimit) * 100) / 100;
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
  const pay = payrollOn(s, prov);

  const deductibleRrsp = rrsp + (matchDeductible ? match : 0);
  const taxableWithoutRrsp = s - pay.enhancedCpp;
  const taxableIncome = Math.max(0, taxableWithoutRrsp - deductibleRrsp);

  const taxesOn = (income) => {
    const parts = provincialPartsOn(income, prov, pay);
    return {
      parts,
      federalTax: on.federal ? federalTaxOn(income, prov, pay) : 0,
      provincialTax: on.provincial ? parts.incomeTax + parts.premium : 0,
    };
  };
  const { parts, federalTax, provincialTax } = taxesOn(taxableIncome);
  const totalTax = federalTax + provincialTax;
  const withoutRrsp = taxesOn(taxableWithoutRrsp);
  const rrspTaxSavings = withoutRrsp.federalTax + withoutRrsp.provincialTax - totalTax;

  const cppTotal = on.cpp ? pay.cpp : 0;
  const eiPremium = on.ei ? pay.ei : 0;
  const totalDeductions = totalTax + cppTotal + eiPremium;
  const left = s - totalDeductions - rrsp - (matchReducesNet ? match : 0);

  return {
    gross: s,
    payroll: pay,
    taxableIncome,
    provincialParts: parts,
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
    net: Math.max(0, left),
    shortfall: Math.max(0, -left), // how much more goes into the RRSP than the pay can cover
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

// ---------- RRSP guidance ----------
// The largest value from 0 to `hi` that passes `test`, which has to pass up to some point only.
function largest(test, hi) {
  let lo = 0;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (test(mid)) lo = mid;
    else hi = mid;
  }
  return lo;
}

// The tax rate on the last dollar of taxable income. Leaves out Ontario's health premium, which
// comes in short, steep steps that aren't part of anyone's tax bracket.
function marginalRate(income, prov, pay) {
  const step = Math.min(0.01, income);
  if (step <= 0) return { federal: 0, provincial: 0, combined: 0 };
  const federal = (federalTaxOn(income, prov, pay) - federalTaxOn(income - step, prov, pay)) / step;
  const provincial = (provincialPartsOn(income, prov, pay).incomeTax - provincialPartsOn(income - step, prov, pay).incomeTax) / step;
  return { federal, provincial, combined: federal + provincial };
}

const RATE_NOISE = 1e-6; // rates closer than this are the same rate

// Taxable incomes below `income` where the marginal rate changes, nearest first.
function rateChangesBelow(income, prov, pay) {
  const { relief } = prov;
  const partsOn = (x) => provincialPartsOn(x, prov, pay);
  const points = [
    ...TAX_2026.federal.brackets.map((b) => b.upTo),
    ...prov.brackets.map((b) => b.upTo + workerDeductionOn(prov, pay)),
    // Where credits stop covering all of the tax, and where each surtax starts.
    largest((x) => federalTaxOn(x, prov, pay) <= 0, income),
    largest((x) => partsOn(x).incomeTax <= 0, income),
    ...prov.surtax.map(({ over }) => largest((x) => partsOn(x).basic <= over, income)),
    relief.from,
    relief.from + Math.min(relief.max, pay.salary * relief.shareOfPay) / relief.rate,
  ];
  return [...new Set(points)].filter((x) => x > 0 && x < income - 0.01).sort((a, b) => b - a);
}

// How much of `income` can be deducted before a dollar saves less than the first one does.
function amountAtTopRate(income, prov, pay) {
  const rate = marginalRate(income, prov, pay).combined;
  if (rate < RATE_NOISE) return 0;
  const isLower = (x) => marginalRate(x, prov, pay).combined < rate - RATE_NOISE;
  return income - (rateChangesBelow(income, prov, pay).find(isLower) ?? 0);
}

// Splits an RRSP contribution on a salary wherever it starts saving at a different rate:
// [{ amount, rate }, ...], in the order the dollars come off.
export function contributionSlices(contribution, salary, prov) {
  const pay = payrollOn(salary, prov);
  const income = salary - pay.enhancedCpp;
  const after = income - contribution;
  const edges = [income, ...rateChangesBelow(income, prov, pay).filter((edge) => edge > after), after];
  const slices = [];
  edges.slice(0, -1).forEach((top, i) => {
    const amount = top - edges[i + 1];
    const rate = marginalRate(top, prov, pay).combined;
    const last = slices.at(-1);
    if (last && Math.abs(last.rate - rate) < RATE_NOISE) last.amount += amount;
    else slices.push({ amount, rate });
  });
  return slices;
}

// RRSP "fill the bracket" guidance for a computeTax() result: a contribution comes off the top of
// taxable income, so it saves the current marginal rate only until income drops into the next
// bracket down. Same logic as the RRSP strategies screen (taxoptimize.ca).
export function rrspOptimalAdvice(tax, prov) {
  const { payroll: pay, taxableIncome } = tax;
  const room = rrspRoom(tax.gross);
  // An employer match uses up room whether or not it's deductible.
  const roomRemaining = Math.max(0, room - tax.totalRrsp);
  const rate = marginalRate(taxableIncome, prov, pay);
  const recommendedTopUp = Math.min(amountAtTopRate(taxableIncome, prov, pay), roomRemaining);

  return {
    room,
    roomRemaining,
    marginalRate: rate.combined,
    marginalRateFederal: rate.federal,
    marginalRateProvincial: rate.provincial,
    recommendedTopUp,
    // The exact tax difference rather than topUp × rate, so it includes Ontario's health premium.
    estimatedSavingsOnTopUp: incomeTaxOn(taxableIncome, prov, pay) - incomeTaxOn(taxableIncome - recommendedTopUp, prov, pay),
  };
}

// Suggests an employee RRSP contribution under one of two strategies, both bounded by the
// estimated RRSP room (which an employer match also consumes, so own + match <= room):
//   'maxSavings'  — contribute until an extra deductible dollar saves no tax, capped at room.
//   'fillBracket' — contribute only while each dollar saves at the top marginal rate.
// `matchConfig` is the employer-match config (see employerMatchAmount); pass a disabled/empty
// config when there's no match. Returns the employee's own annual contribution, in whole dollars.
export function maxRrspContribution(salary, strategy, matchConfig, prov) {
  const s = Math.max(0, Number(salary) || 0);
  const pay = payrollOn(s, prov);
  const income = s - pay.enhancedCpp;
  const room = rrspRoom(s);

  const deductible = strategy === 'maxSavings'
    ? income - largest((x) => incomeTaxOn(x, prov, pay) <= 0, income)
    : amountAtTopRate(income, prov, pay);

  const own = largest((x) => {
    const match = employerMatchAmount(s, x, matchConfig);
    return x + match <= room && x + (matchConfig.deductible ? match : 0) <= deductible;
  }, room);
  return Math.floor(own + 1e-6); // the search stops a hair under the limit
}
