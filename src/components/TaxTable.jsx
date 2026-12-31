// Gross salary to take-home pay for the selected period, with the math behind each number.
import { TAX } from '../constants/tax-rates.js';
import { REFUND_TIP } from '../constants/tips.js';
import { periodDivisor, rrspReturnPct } from '../domain/budget.js';
import { explainProgressiveTax, federalCreditsOn } from '../domain/tax.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { dollars, money, pct1 } from '../utils/format.js';
import { CalcNumber } from './CalcNumber.jsx';
import { PeriodLink } from './PeriodLink.jsx';
import { Explained } from './Tooltip.jsx';

const percent = (rate, digits) => `${(rate * 100).toFixed(digits)}%`;
const exact = (n) => `$${n.toFixed(0)}`;

// Each of these explains one number, from the same figures and brackets the calculation used.
function explainTaxes(tax, prov) {
  const { federal } = TAX;
  const inQuebec = prov.code === 'QC';
  const parts = tax.provincialParts;
  const credits = (amount, rate) => `− credits ${dollars(amount)} × ${percent(rate, 2)} = ${exact(amount * rate)}`;
  return [
    `Taxable income ${exact(tax.taxableIncome)}: gross − RRSP − enhanced ${inQuebec ? 'QPP' : 'CPP'} ${exact(tax.payroll.enhancedCpp)}`,
    `Credits: basic personal amount${inQuebec ? '; federally also QPP, EI, QPIP and employment' : ', CPP, EI and employment, where they apply'}`,
    'Federal tax:',
    ...explainProgressiveTax(tax.taxableIncome, federal.brackets),
    `${credits(federalCreditsOn(tax.payroll), federal.creditRate)}${inQuebec ? `, − ${percent(prov.federalAbatement, 1)} Quebec abatement` : ''} → ${exact(tax.federalTax)}`,
    `${prov.name} provincial tax:`,
    ...(inQuebec ? [`After the deduction for workers: ${exact(parts.taxable)}`] : []),
    ...explainProgressiveTax(parts.taxable, prov.brackets),
    credits(parts.credits, prov.creditRate),
    ...(parts.surtax > 0 ? [`+ surtax ${exact(parts.surtax)}`] : []),
    ...(parts.relief > 0 ? [`− low-income tax break ${exact(parts.relief)}`] : []),
    ...(parts.premium > 0 ? [`+ health premium ${exact(parts.premium)}`] : []),
    `→ ${exact(tax.provincialTax)}`,
    `Total = ${exact(tax.totalTax)}/yr`,
  ];
}

function explainCpp(tax, { code, cpp }) {
  const inQuebec = code === 'QC';
  const gross = exact(tax.gross);
  return [
    `${inQuebec ? 'QPP + QPP2' : 'CPP + CPP2'}: (min(${gross}, $${cpp.ympe.toLocaleString()}) − $${cpp.exemption.toLocaleString()}) × ${percent(cpp.rate, 2)} + ${inQuebec ? 'QPP2' : 'CPP2'} → ${exact(tax.cpp)}`,
  ];
}

function explainEi(tax, { code, ei, qpip }) {
  const inQuebec = code === 'QC';
  const gross = exact(tax.gross);
  return [
    `${inQuebec ? 'EI + QPIP' : 'EI'}: min(${gross}, $${ei.maxInsurable.toLocaleString()}) × ${percent(ei.rate, 2)} (cap $${ei.maxPremium.toLocaleString()})${inQuebec ? ` + min(${gross}, $${qpip.maxInsurable.toLocaleString()}) × ${percent(qpip.rate, 2)}` : ''} → ${exact(tax.ei)}`,
  ];
}

function explainTotal(tax, prov) {
  const [pension, insurance] = prov.code === 'QC' ? ['QPP', 'EI + QPIP'] : ['CPP', 'EI'];
  return [
    `Federal ${exact(tax.federalTax)} + ${prov.name} ${exact(tax.provincialTax)} + ${pension} ${exact(tax.cpp)} + ${insurance} ${exact(tax.ei)}`,
    `= ${exact(tax.totalDeductions)}/yr (${pct1(tax.effectiveRate * 100)}% of gross)`,
  ];
}

function explainNet(tax) {
  const match = tax.matchReducesNet && tax.employerMatch > 0 ? ` − employer match ${exact(tax.employerMatch)}` : '';
  return [
    `Gross ${exact(tax.gross)} − deductions ${exact(tax.totalDeductions)} − RRSP ${exact(tax.rrspContribution)}${match}`,
    `= ${exact(tax.net)}/yr${tax.shortfall > 0 ? ', since it stops at zero' : ''}`,
  ];
}

function explainRrspSavings(tax, prov) {
  return [
    `Tax without RRSP deduction − tax with it (federal + ${prov.name})`,
    `= ${exact(tax.rrspTaxSavings)}/yr saved`,
    `This is a refund owed to you when you file your tax return — it isn't paid out per paycheck.`,
  ];
}

function explainRrspReturn(tax) {
  return [
    `Tax savings ÷ deductible RRSP contributions`,
    `${exact(tax.rrspTaxSavings)} ÷ ${exact(tax.deductibleRrsp)} = ${pct1(rrspReturnPct(tax))}%`,
    `This is your effective return on each deductible RRSP dollar from tax savings alone — the higher this is, the more valuable that contribution was for your bracket.`,
  ];
}

function RrspRows({ tax, prov, amount }) {
  return (
    <>
      <tr><td>RRSP contribution</td><td>−{amount(tax.rrspContribution)}</td></tr>
      {tax.employerMatch > 0 && (
        <>
          <tr>
            <td><small>↳ employer match (into RRSP)</small></td>
            <td><small>{tax.matchReducesNet ? '−' : '+'}{amount(tax.employerMatch)}</small></td>
          </tr>
          <tr><td><small>Total RRSP contributions</small></td><td><small>{amount(tax.totalRrsp)}</small></td></tr>
        </>
      )}
      <tr>
        <td>
          <small>
            ↳ tax savings from RRSP{' '}
            <Explained className="italic" lines={REFUND_TIP}>(refund, not yet realized)</Explained>
          </small>
        </td>
        <td>
          <small><CalcNumber byProvince math={explainRrspSavings(tax, prov)}>{amount(tax.rrspTaxSavings)}</CalcNumber></small>{' '}
          <small className="ml-1 inline-block rounded-full bg-good/15 px-1.5 font-semibold text-good">
            <CalcNumber byProvince math={explainRrspReturn(tax)}>{pct1(rrspReturnPct(tax))}%</CalcNumber>
          </small>
        </td>
      </tr>
    </>
  );
}

/** One deduction, with a checkbox to leave it out. `setting` is its switch in DEFAULT_BUDGET. */
function DeductionRow({ setting, label, math, children }) {
  const { budget, update } = useBudget();
  const enabled = budget[setting];
  return (
    <tr className={enabled ? '' : '*:text-muted *:line-through'}>
      <td>
        <label className="mb-0 inline-flex items-center">
          <input type="checkbox" checked={enabled} onChange={(e) => update({ [setting]: e.target.checked })} />
          {label}
        </label>
      </td>
      <td><CalcNumber byProvince math={math}>{enabled ? `−${children}` : '—'}</CalcNumber></td>
    </tr>
  );
}

export function TaxTable() {
  const { budget, tax, province: prov } = useBudget();
  const inQuebec = prov.code === 'QC';
  const divisor = periodDivisor(budget);
  const amount = (annual) => money(annual / divisor);

  return (
    <table className="figures w-full">
      <tbody>
        <tr><td>Gross salary / <PeriodLink /></td><td>{amount(tax.gross)}</td></tr>
        <DeductionRow setting="taxesEnabled" label="Taxes" math={explainTaxes(tax, prov)}>{amount(tax.totalTax)}</DeductionRow>
        <DeductionRow setting="cppEnabled" label={inQuebec ? 'QPP' : 'CPP'} math={explainCpp(tax, prov)}>{amount(tax.cpp)}</DeductionRow>
        <DeductionRow setting="eiEnabled" label={inQuebec ? 'EI & QPIP' : 'EI'} math={explainEi(tax, prov)}>{amount(tax.ei)}</DeductionRow>
        <tr className="border-t-2 border-line font-bold">
          <td>Total deductions ({pct1(tax.effectiveRate * 100)}%)</td>
          <td><CalcNumber byProvince math={explainTotal(tax, prov)}>−{amount(tax.totalDeductions)}</CalcNumber></td>
        </tr>
        {tax.rrspContribution > 0 && <RrspRows tax={tax} prov={prov} amount={amount} />}
        <tr className="font-bold text-good">
          <td>Net take-home / <PeriodLink /></td>
          <td><CalcNumber byProvince math={explainNet(tax)}>{amount(tax.net)}</CalcNumber></td>
        </tr>
      </tbody>
    </table>
  );
}
