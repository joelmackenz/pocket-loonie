// Turns a budget into CSV text and back, for the user's own backup file.
import { UNALLOCATED_COLOR } from '../constants/budget.js';
import { segmentAmount } from '../domain/budget.js';

function csvCell(val) {
  const s = String(val ?? '');
  return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
}

export function budgetToCsv(budget) {
  const { employerMatch } = budget;
  const rows = [
    ['type', 'name', 'color', 'value', 'expanded', 'category'],
    ['setting', 'salary', '', budget.salary, ''],
    ['setting', 'rrspContribution', '', budget.rrspContribution, ''],
    ['setting', 'rrspUnusedRoom', '', budget.rrspUnusedRoom, ''],
    ['setting', 'rrspPeriod', '', budget.rrspPeriod, ''],
    ['setting', 'period', '', budget.currentPeriod, ''],
    ['setting', 'timeBasis', '', budget.timeBasis, ''],
    ['setting', 'taxesEnabled', '', budget.taxesEnabled, ''],
    ['setting', 'cppEnabled', '', budget.cppEnabled, ''],
    ['setting', 'eiEnabled', '', budget.eiEnabled, ''],
    ['setting', 'segmentUnit', '', budget.segmentUnit, ''],
    ['setting', 'chartDetail', '', budget.chartDetail, ''],
    ['setting', 'province', '', budget.province, ''],
    ['setting', 'provinceOverrides', '', JSON.stringify(budget.provinceOverrides), ''],
    ['setting', 'employerMatchEnabled', '', employerMatch.enabled, ''],
    ['setting', 'employerMatchRate', '', employerMatch.rate, ''],
    ['setting', 'employerMatchCapType', '', employerMatch.capType, ''],
    ['setting', 'employerMatchCapValue', '', employerMatch.capValue, ''],
    ['setting', 'employerMatchReducesNet', '', employerMatch.reducesNet, ''],
    ['setting', 'employerMatchDeductible', '', employerMatch.deductible, ''],
  ];
  budget.segments.forEach((seg) => {
    rows.push(['segment', seg.name, seg.color, segmentAmount(seg), seg.expanded ? 'true' : '', seg.category]);
    (seg.subsegments || []).forEach((sub) => {
      rows.push(['sub', sub.name, sub.color, sub.amount, '']);
    });
  });
  Object.entries(budget.sliceVisibility).forEach(([label, visible]) => {
    rows.push(['visibility', label, '', visible, '']);
  });
  return rows.map((r) => r.map(csvCell).join(',')).join('\n');
}

function parseCSVText(text) {
  const rows = [];
  let row = [], field = '', inQ = false;
  for (let i = 0; i <= text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQ = false; }
      else field += c;
    } else if (c === '"') {
      inQ = true;
    } else if (c === ',' || c === undefined || c === '\n' || c === '\r') {
      row.push(field); field = '';
      if (c === '\r' && text[i + 1] === '\n') i++;
      if (c !== ',') { if (row.some((v) => v)) rows.push(row); row = []; }
    } else {
      field += c;
    }
  }
  return rows;
}

// How each setting row is read back into the budget.
const SETTINGS = {
  salary: (budget, value) => { budget.salary = value; },
  rrspContribution: (budget, value) => { budget.rrspContribution = value; },
  rrspUnusedRoom: (budget, value) => { budget.rrspUnusedRoom = value; },
  rrspPeriod: (budget, value) => { budget.rrspPeriod = value; },
  period: (budget, value) => { budget.currentPeriod = value; },
  timeBasis: (budget, value) => { budget.timeBasis = value; },
  taxesEnabled: (budget, value) => { budget.taxesEnabled = value === 'true'; },
  cppEnabled: (budget, value) => { budget.cppEnabled = value === 'true'; },
  eiEnabled: (budget, value) => { budget.eiEnabled = value === 'true'; },
  segmentUnit: (budget, value) => { budget.segmentUnit = value; },
  chartDetail: (budget, value) => { budget.chartDetail = value; },
  province: (budget, value) => { budget.province = value; },
  provinceOverrides: (budget, value) => {
    try { budget.provinceOverrides = JSON.parse(value); } catch { /* keep the current ones */ }
  },
  employerMatchEnabled: (budget, value) => { budget.employerMatch.enabled = value === 'true'; },
  employerMatchRate: (budget, value) => { budget.employerMatch.rate = Number(value) || 0; },
  employerMatchCapType: (budget, value) => { budget.employerMatch.capType = value; },
  employerMatchCapValue: (budget, value) => { budget.employerMatch.capValue = Number(value) || 0; },
  employerMatchReducesNet: (budget, value) => { budget.employerMatch.reducesNet = value === 'true'; },
  employerMatchDeductible: (budget, value) => { budget.employerMatch.deductible = value === 'true'; },
};

/** The budget fields found in the text, to pass to mergeBudget; null if it isn't one of our files. */
export function csvToBudget(text) {
  const [header, ...rows] = parseCSVText(text);
  if (header?.[0] !== 'type') return null;

  const budget = { segments: [], sliceVisibility: {}, employerMatch: {} };
  let currentSeg = null;
  rows.forEach(([type, name, rawColor, value, , category = '']) => {
    const color = /^#[0-9a-f]{6}$/i.test(rawColor) ? rawColor : UNALLOCATED_COLOR;
    if (type === 'setting') {
      if (Object.hasOwn(SETTINGS, name)) SETTINGS[name](budget, value);
    } else if (type === 'segment') {
      currentSeg = { name, color, category, amount: Number(value) || 0, expanded: false, subsegments: [] };
      budget.segments.push(currentSeg);
    } else if (type === 'sub' && currentSeg) {
      currentSeg.subsegments.push({ name, color, amount: Number(value) || 0 });
    } else if (type === 'visibility') {
      budget.sliceVisibility[name] = value !== 'false';
    }
  });
  budget.segments.forEach((seg) => { if (!seg.subsegments.length) delete seg.subsegments; });
  return budget;
}
