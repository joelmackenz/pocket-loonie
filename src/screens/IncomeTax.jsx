// Income & tax: salary, province, RRSP contribution, employer match and the tax table.
import { useState } from 'react';
import { BudgetPage } from '../components/BudgetPage.jsx';
import { CalcNumber } from '../components/CalcNumber.jsx';
import { MatchDialog } from '../components/MatchDialog.jsx';
import { MaximizeDialog } from '../components/MaximizeDialog.jsx';
import { MoneyInput } from '../components/NumberInput.jsx';
import { ProvinceName } from '../components/ProvinceName.jsx';
import { ProvinceRatesDialog } from '../components/ProvinceRatesDialog.jsx';
import { ProvinceSelect } from '../components/ProvinceSelect.jsx';
import { RrspOptimizer } from '../components/RrspOptimizer.jsx';
import { TaxTable } from '../components/TaxTable.jsx';
import { PERIODS, TAX_NOTES } from '../constants/budget.js';
import { RRSP_2026 } from '../constants/tax-2026.js';
import { periodDivisor, savingsBenchmark } from '../domain/budget.js';
import { rrspRoom } from '../domain/tax.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { dollars, money } from '../utils/format.js';

function SavingsHint() {
  const { budget, tax: { gross } } = useBudget();
  const { label, minRate, maxRate, low, high } = savingsBenchmark(gross);
  const divisor = periodDivisor(budget);
  const math = [
    `Gross ${dollars(gross)}/yr is in the "${label}" tier (wildandfreetools.com benchmark).`,
    `Low: ${dollars(gross)} × ${(minRate * 100).toFixed(0)}% = ${money(low)}/yr`,
    `High: ${dollars(gross)} × ${(maxRate * 100).toFixed(0)}% = ${money(high)}/yr`,
  ];

  return (
    <small className="mb-4 inline-block">
      Recommended savings rate for this income: {label} of gross — about{' '}
      <strong><CalcNumber math={math}>{money(low / divisor)}–{money(high / divisor)}</CalcNumber></strong>
      /{PERIODS[budget.currentPeriod].short} ({money(low)}–{money(high)}/yr).
    </small>
  );
}

function RrspWarning() {
  const { tax } = useBudget();
  const room = rrspRoom(tax.gross);
  // The employer match also uses up RRSP room (CRA counts both), so warn on the total.
  if (tax.totalRrsp <= room) return null;
  return (
    <small className="mb-2 block text-danger">
      Total RRSP contributions exceed your estimated room of {money(room)}/yr ({RRSP_2026.rate * 100}% of gross, capped
      at {money(RRSP_2026.dollarLimit)})
    </small>
  );
}

function EmployerMatch({ onEdit }) {
  const { budget: { employerMatch: match }, update } = useBudget();
  const cap = {
    dollar: `capped at ${money(match.capValue)}/yr`,
    salaryPct: `on contributions up to ${match.capValue}% of salary`,
  }[match.capType] ?? 'no cap';

  return (
    <>
      <div className="mt-2.5 mb-1 flex items-center justify-between gap-2">
        <label className="mb-0">
          <input type="checkbox" checked={match.enabled} onChange={(e) => update({ employerMatch: { ...match, enabled: e.target.checked } })} />
          Employer RRSP match
        </label>
        {match.enabled && <button type="button" className="btn-quiet btn-small shrink-0" onClick={onEdit}>Edit match…</button>}
      </div>
      {match.enabled && (
        <small className="block text-muted">
          {match.rate}% match, {cap} · {match.deductible ? 'tax-deductible' : 'tax-neutral'}, {match.reducesNet ? 'reduces net cash' : 'employer-funded'}.
        </small>
      )}
    </>
  );
}

const DIALOGS = { match: MatchDialog, maximize: MaximizeDialog, rates: ProvinceRatesDialog };

export function IncomeTax() {
  const { budget, province, update } = useBudget();
  const [open, setOpen] = useState(null); // a key of DIALOGS
  const OpenDialog = DIALOGS[open];

  return (
    <BudgetPage title="Income & tax">
      <section>
        <p>Uses 2026 tax rates for <ProvinceName />.</p>

        <label htmlFor="province">Province or territory</label>
        <div className="mb-2.5 flex items-center gap-2">
          <ProvinceSelect className="mb-0" id="province" value={province.code} onChange={(code) => update({ province: code })} />
          <button type="button" className="btn-quiet btn-small shrink-0" onClick={() => setOpen('rates')}>Edit rates…</button>
        </div>

        <label htmlFor="salary">Gross annual salary</label>
        <MoneyInput id="salary" step="1000" value={budget.salary} onChange={(salary) => update({ salary })} />
        <SavingsHint />

        <label htmlFor="rrsp-contribution">RRSP contribution (annual)</label>
        <MoneyInput id="rrsp-contribution" step="500" value={budget.rrspContribution} onChange={(rrspContribution) => update({ rrspContribution })} />
        <RrspWarning />
        <button type="button" className="btn-outline btn-small mb-2" onClick={() => setOpen('maximize')}>Maximize tax savings…</button>

        <EmployerMatch onEdit={() => setOpen('match')} />
        <RrspOptimizer />
        <TaxTable />

        <small className="mt-4 block text-muted">
          Estimate only — employment income with Basic Personal Amount, no other credits. Includes federal + provincial
          tax, {TAX_NOTES[province.code] ?? TAX_NOTES.default} Not financial advice.
        </small>
      </section>

      {OpenDialog && <OpenDialog onClose={() => setOpen(null)} />}
    </BudgetPage>
  );
}
