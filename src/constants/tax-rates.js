// ---------- Canadian tax rates ----------
// Two parts: cra-rates.json, which scripts/update-tax-rates.js rewrites from the CRA's tables, and
// the rest below, which is updated by hand because the CRA doesn't publish it in those tables.
// Assumptions: employment income only, with the credits every employee gets (Basic Personal
// Amount, CPP, EI, employment); ignores the high-income phase-outs of the Basic Personal Amount
// (federal and Yukon >$181k, Manitoba >$200k in 2026) and low-income tax breaks outside Ontario and BC.
import cra from './cra-rates.json' with { type: 'json' };

// Keyed by province/territory code, in alphabetical order for the selector.
const BY_HAND = {
  AB: { name: 'Alberta' },
  BC: {
    name: 'British Columbia',
    relief: { shareOfPay: 1, from: 25570, rate: 0.0356 }, // BC tax reduction; its `max` comes from the CRA
  },
  MB: { name: 'Manitoba' },
  NB: { name: 'New Brunswick' },
  NL: { name: 'Newfoundland and Labrador' },
  NS: { name: 'Nova Scotia' },
  NT: { name: 'Northwest Territories' },
  NU: { name: 'Nunavut' },
  ON: {
    name: 'Ontario',
    // LIFT credit. It covers everything the separate Ontario tax reduction would for an employee.
    relief: { max: 875, shareOfPay: 0.0505, from: 32500, rate: 0.05 },
    // Each step adds `rate` of the taxable income over `over`, up to `max`.
    healthPremium: [
      { over: 20000, rate: 0.06, max: 300 },
      { over: 36000, rate: 0.06, max: 150 },
      { over: 48000, rate: 0.25, max: 150 },
      { over: 72000, rate: 0.25, max: 150 },
      { over: 200000, rate: 0.25, max: 150 },
    ],
  },
  PE: { name: 'Prince Edward Island' },
  QC: {
    name: 'Quebec',
    // Quebec runs its own income tax. When updating it, change these three too; they're shown in the app.
    incomeTax: {
      year: 2026,
      updated: '2026-12-30',
      source: 'https://www.revenuquebec.ca/en/citizens/your-situation/new-residents/the-quebec-tax-system/income-tax-rates/',
    },
    brackets: [
      { upTo: 54345, rate: 0.14 },
      { upTo: 108680, rate: 0.19 },
      { upTo: 132245, rate: 0.24 },
      { upTo: null, rate: 0.2575 },
    ],
    bpa: 18952,
    creditRate: 0.14,
    creditsPayroll: false, // QPP, EI and QPIP are already built into Quebec's basic amount
    workerDeduction: { rate: 0.06, max: 1450 },
  },
  SK: { name: 'Saskatchewan' },
  YT: { name: 'Yukon' },
};

// JSON has no Infinity, so the open-ended top bracket is saved as null.
const openEnded = (brackets) => brackets.map(({ upTo, rate }) => ({ upTo: upTo ?? Infinity, rate }));

function mergeProvince(byHand, fromCra) {
  const merged = { ...byHand, ...fromCra };
  merged.brackets = openEnded(merged.brackets);
  if (byHand.relief) merged.relief = { ...byHand.relief, ...fromCra.relief };
  return merged;
}

// Federal tax, CPP and EI are national, so they live at the top level; Quebec's entry also overrides
// the pension and EI numbers. Users can override a province's numbers at runtime (see provinceData
// in domain/tax.js and components/ProvinceRatesDialog.jsx).
export const TAX = {
  year: cra.year,
  updated: cra.updated, // when the CRA's numbers last changed here, and the page they came from
  source: cra.source,
  federal: { ...cra.federal, brackets: openEnded(cra.federal.brackets) },
  cpp: cra.cpp,
  ei: cra.ei,
  defaultProvince: 'ON',
  provinces: Object.fromEntries(Object.entries(BY_HAND).map(([code, byHand]) => [code, mergeProvince(byHand, cra.provinces[code])])),
};

// RRSP deduction room: 18% of earned income, capped at the CRA's dollar limit.
// Room left over from past years is typed in by the user (`rrspUnusedRoom` in the budget).
export const RRSP = {
  rate: 0.18,
  dollarLimit: cra.rrspLimit,
};
