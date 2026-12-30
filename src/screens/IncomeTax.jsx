// RRSP planner: salary, province, RRSP contribution, employer match and the tax table.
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
import { Sources } from '../components/Sources.jsx';
import { Tabs } from '../components/Tab.jsx';
import { TaxTable } from '../components/TaxTable.jsx';
import { PERIODS, RRSP_PERIODS, TAX_NOTES } from '../constants/budget.js';
import { LINKS } from '../constants/links.js';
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

// Typed in per year, month or 2 weeks, but always kept per year.
function RrspContribution() {
  const { budget: { rrspContribution, rrspPeriod }, update } = useBudget();
  const { divisor } = PERIODS[rrspPeriod];
  const toCents = (amount) => Math.round((Number(amount) || 0) * 100) / 100;

  return (
    <>
      <label htmlFor="rrsp-contribution">RRSP contribution</label>
      <Tabs
        className="mb-2"
        tabClassName="flex-none"
        label="How often you contribute"
        options={RRSP_PERIODS}
        value={rrspPeriod}
        onChange={(period) => update({ rrspPeriod: period })}
      />
      <MoneyInput
        key={rrspPeriod} // so a half-typed amount isn't carried over to another period
        id="rrsp-contribution"
        step={rrspPeriod === 'year' ? 500 : 50}
        value={toCents(rrspContribution / divisor)}
        onChange={(typed) => update({ rrspContribution: toCents(typed * divisor) })}
      />
      {rrspPeriod !== 'year' && <small className="mb-2 block text-muted">= {money(rrspContribution)} per year</small>}
    </>
  );
}

function RrspWarning() {
  const { tax } = useBudget();
  const room = rrspRoom(tax.gross);
  // The employer match also uses up RRSP room (CRA counts both), so warn on the total.
  if (tax.totalRrsp <= room) return null;
  return (
    <small className="mb-2 block text-danger">
      {tax.shortfall > 0 && 'This is more than your pay after deductions, so your take-home shows as $0. '}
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
  const pension = province.code === 'QC' ? 'QPP' : 'CPP';

  return (
    <BudgetPage title="RRSP planner">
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

        <RrspContribution />
        <RrspWarning />
        <button type="button" className="btn-outline btn-small mb-2" onClick={() => setOpen('maximize')}>Maximize tax savings…</button>

        <EmployerMatch onEdit={() => setOpen('match')} />
        <RrspOptimizer />
        <TaxTable />

        <small className="mt-4 block text-muted">
          Estimate only — employment income with the Basic Personal Amount and the credits for {pension}, EI and employment,
          but no others. Includes federal + provincial tax, {TAX_NOTES[province.code] ?? TAX_NOTES.default} Not financial advice.
        </small>
        <Sources links={[LINKS.savingsGuide]} />
      </section>

      {OpenDialog && <OpenDialog onClose={() => setOpen(null)} />}
    </BudgetPage>
  );
}
