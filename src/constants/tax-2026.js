// ---------- Canadian tax constants for 2026 ----------
// Sources: CRA 2026 rates page and T4127 (123rd ed.), KPMG 2026 tables (Sept 30, 2026) for the
// basic personal amounts and Quebec, Revenu Québec / Retraite Québec for QPP, QPIP and the
// deduction for workers.
// Assumptions: employment income only, with the credits every employee gets (Basic Personal
// Amount, CPP, EI, employment); ignores the high-income phase-outs of the Basic Personal Amount
// (federal and Yukon >$181k, Manitoba >$200k) and low-income tax breaks outside Ontario and BC.
//
// Federal tax, CPP and EI are national, so they live at the top level. Each province or
// territory is one entry in the `provinces` map; Quebec's entry also overrides the pension
// and EI numbers. Users can override a province's numbers at runtime (see provinceData in
// domain/tax.js and components/ProvinceRatesDialog.jsx).

export const TAX_2026 = {
  federal: {
    brackets: [
      { upTo: 58523, rate: 0.14 },
      { upTo: 117045, rate: 0.205 },
      { upTo: 181440, rate: 0.26 },
      { upTo: 258482, rate: 0.29 },
      { upTo: Infinity, rate: 0.33 },
    ],
    bpa: 16452,       // Basic Personal Amount
    creditRate: 0.14, // credited at lowest bracket rate
    employment: 1501, // Canada employment amount
  },
  cpp: {
    rate: 0.0595,
    baseRate: 0.0495,   // this part earns a tax credit; the rest is deducted from income
    exemption: 3500,
    ympe: 74600,        // max pensionable earnings (basic CPP ceiling)
    cpp2Rate: 0.04,
    cpp2Ceiling: 85000, // CPP2 applies between ympe and this
  },
  ei: {
    rate: 0.0163,
    maxInsurable: 68900,
    maxPremium: 1123.07,
  },

  defaultProvince: 'ON',

  // Keyed by province/territory code, in alphabetical order for the selector.
  provinces: {
    AB: {
      name: 'Alberta',
      brackets: [
        { upTo: 61200, rate: 0.08 },
        { upTo: 154259, rate: 0.1 },
        { upTo: 185111, rate: 0.12 },
        { upTo: 246813, rate: 0.13 },
        { upTo: 370220, rate: 0.14 },
        { upTo: Infinity, rate: 0.15 },
      ],
      bpa: 22769,
      creditRate: 0.08,
    },
    BC: {
      name: 'British Columbia',
      brackets: [
        { upTo: 50363, rate: 0.056 },
        { upTo: 100728, rate: 0.077 },
        { upTo: 115648, rate: 0.105 },
        { upTo: 140430, rate: 0.1229 },
        { upTo: 190405, rate: 0.147 },
        { upTo: 265545, rate: 0.168 },
        { upTo: Infinity, rate: 0.205 },
      ],
      bpa: 13216,
      creditRate: 0.056,
      relief: { max: 690, shareOfPay: 1, from: 25570, rate: 0.0356 }, // BC tax reduction
    },
    MB: {
      // Brackets frozen at 2024 levels (Manitoba Budget 2025); CRA's rates page still lists the unfrozen ones.
      name: 'Manitoba',
      brackets: [
        { upTo: 47000, rate: 0.108 },
        { upTo: 100000, rate: 0.1275 },
        { upTo: Infinity, rate: 0.174 },
      ],
      bpa: 15780,
      creditRate: 0.108,
    },
    NB: {
      name: 'New Brunswick',
      brackets: [
        { upTo: 52333, rate: 0.094 },
        { upTo: 104666, rate: 0.14 },
        { upTo: 193861, rate: 0.16 },
        { upTo: Infinity, rate: 0.195 },
      ],
      bpa: 13664,
      creditRate: 0.094,
    },
    NL: {
      name: 'Newfoundland and Labrador',
      brackets: [
        { upTo: 44678, rate: 0.087 },
        { upTo: 89354, rate: 0.145 },
        { upTo: 159528, rate: 0.158 },
        { upTo: 223340, rate: 0.178 },
        { upTo: 285319, rate: 0.198 },
        { upTo: 570638, rate: 0.208 },
        { upTo: 1141275, rate: 0.213 },
        { upTo: Infinity, rate: 0.218 },
      ],
      bpa: 13094,
      creditRate: 0.087,
    },
    NS: {
      name: 'Nova Scotia',
      brackets: [
        { upTo: 30995, rate: 0.0879 },
        { upTo: 61991, rate: 0.1495 },
        { upTo: 97417, rate: 0.1667 },
        { upTo: 157124, rate: 0.175 },
        { upTo: Infinity, rate: 0.21 },
      ],
      bpa: 11932,
      creditRate: 0.0879,
    },
    NT: {
      name: 'Northwest Territories',
      brackets: [
        { upTo: 53003, rate: 0.059 },
        { upTo: 106009, rate: 0.086 },
        { upTo: 172346, rate: 0.122 },
        { upTo: Infinity, rate: 0.1405 },
      ],
      bpa: 18198,
      creditRate: 0.059,
    },
    NU: {
      name: 'Nunavut',
      brackets: [
        { upTo: 55801, rate: 0.04 },
        { upTo: 111602, rate: 0.07 },
        { upTo: 181439, rate: 0.09 },
        { upTo: Infinity, rate: 0.115 },
      ],
      bpa: 19659,
      creditRate: 0.04,
    },
    ON: {
      name: 'Ontario',
      brackets: [
        { upTo: 53891, rate: 0.0505 },
        { upTo: 107785, rate: 0.0915 },
        { upTo: 150000, rate: 0.1116 },
        { upTo: 220000, rate: 0.1216 },
        { upTo: Infinity, rate: 0.1316 },
      ],
      bpa: 12989,
      creditRate: 0.0505,
      surtax: [{ over: 5818, rate: 0.2 }, { over: 7446, rate: 0.36 }], // charged on the tax itself, and they stack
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
    PE: {
      name: 'Prince Edward Island',
      brackets: [
        { upTo: 33928, rate: 0.095 },
        { upTo: 65820, rate: 0.1347 },
        { upTo: 106890, rate: 0.166 },
        { upTo: 142520, rate: 0.1762 },
        { upTo: 200000, rate: 0.19 },
        { upTo: Infinity, rate: 0.2 },
      ],
      bpa: 15000,
      creditRate: 0.095,
    },
    QC: {
      name: 'Quebec',
      brackets: [
        { upTo: 54345, rate: 0.14 },
        { upTo: 108680, rate: 0.19 },
        { upTo: 132245, rate: 0.24 },
        { upTo: Infinity, rate: 0.2575 },
      ],
      bpa: 18952,
      creditRate: 0.14,
      federalAbatement: 0.165, // federal tax is reduced by this share for Quebec residents
      cpp: { rate: 0.063, baseRate: 0.053 }, // QPP; same exemption, ceilings and second-tier rate as CPP
      creditsPayroll: false, // QPP, EI and QPIP are already built into Quebec's basic amount
      workerDeduction: { rate: 0.06, max: 1450 },
      ei: { rate: 0.013, maxPremium: 895.7 },
      qpip: { rate: 0.0043, maxInsurable: 103000 }, // parental insurance, shown together with EI
    },
    SK: {
      name: 'Saskatchewan',
      brackets: [
        { upTo: 54532, rate: 0.105 },
        { upTo: 155805, rate: 0.125 },
        { upTo: Infinity, rate: 0.145 },
      ],
      bpa: 20381,
      creditRate: 0.105,
    },
    YT: {
      name: 'Yukon',
      brackets: [
        { upTo: 58523, rate: 0.064 },
        { upTo: 117045, rate: 0.09 },
        { upTo: 181440, rate: 0.109 },
        { upTo: 500000, rate: 0.128 },
        { upTo: Infinity, rate: 0.15 },
      ],
      bpa: 16452,
      creditRate: 0.064,
      employment: 1501,
    },
  },
};

// RRSP deduction room: 18% of earned income, capped at this dollar limit (CRA, 2026).
// Ignores any prior-year carry-forward room, which this app has no way to know.
export const RRSP_2026 = {
  rate: 0.18,
  dollarLimit: 33810,
};
