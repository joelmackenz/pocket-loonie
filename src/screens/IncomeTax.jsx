// RRSP planner: salary, province, RRSP contribution, employer match and the tax table.
import { useState } from 'react';
import { BudgetPage } from '../components/BudgetPage.jsx';
import { MatchDialog } from '../components/MatchDialog.jsx';
import { MaximizeDialog } from '../components/MaximizeDialog.jsx';
import { NotAdvice } from '../components/NotAdvice.jsx';
import { MoneyInput } from '../components/NumberInput.jsx';
import { ProvinceRatesDialog } from '../components/ProvinceRatesDialog.jsx';
import { ProvinceSelect } from '../components/ProvinceSelect.jsx';
import { RemoveButton } from '../components/RemoveButton.jsx';
import { RrspOptimizer } from '../components/RrspOptimizer.jsx';
import { Tabs } from '../components/Tab.jsx';
import { TaxRatesNote } from '../components/TaxRatesNote.jsx';
import { TaxTable } from '../components/TaxTable.jsx';
import { InfoTip } from '../components/Tooltip.jsx';
import { PERIODS, RRSP_PERCENTS, RRSP_PERIODS, TAX_NOTES } from '../constants/budget.js';
import { RRSP } from '../constants/tax-rates.js';
import { UNUSED_ROOM_TIP } from '../constants/tips.js';
import { rrspRoom } from '../domain/tax.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { money, toCents } from '../utils/format.js';

// Typed in per year, month or 2 weeks, but always kept per year.
function RrspContribution() {
  const { budget: { rrspContribution, rrspPeriod }, tax, update } = useBudget();
  const { divisor } = PERIODS[rrspPeriod];

  function fill(e, percent) {
    e.currentTarget.focus(); // iPhones don't do this, and the field shows what was typed until it loses focus
    update({ rrspContribution: toCents((tax.gross * percent) / 100) });
  }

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
      <div className="flex items-center gap-4">
        <div className="shrink-0 grow basis-32">
          <MoneyInput
            key={rrspPeriod} // so a half-typed amount isn't carried over to another period
            id="rrsp-contribution"
            step={rrspPeriod === 'year' ? 500 : 50}
            value={toCents(rrspContribution / divisor)}
            onChange={(typed) => update({ rrspContribution: toCents(typed * divisor) })}
          />
        </div>
        <div className="mb-4 flex items-center gap-2">
          {RRSP_PERCENTS.map((percent) => (
            <button key={percent} type="button" className="btn-outline btn-small" onClick={(e) => fill(e, percent)}>{percent}%</button>
          ))}
          <small className="text-muted">of gross annual salary</small>
        </div>
      </div>
      {rrspPeriod !== 'year' && <small className="mb-2 block text-muted">= {money(rrspContribution)} per year</small>}
    </>
  );
}

// Behind a button until it's needed, but always shown when there's an amount, since it changes the results.
function UnusedRoom() {
  const { budget, update } = useBudget();
  const hasRoom = budget.rrspUnusedRoom > 0;
  const [open, setOpen] = useState(hasRoom);
  if (!open) return <button type="button" className="btn-outline btn-small mb-7" onClick={() => setOpen(true)}>Add unused RRSP room</button>;

  function remove() {
    update({ rrspUnusedRoom: 0 });
    setOpen(false);
  }

  return (
    <div className="min-w-0 grow basis-72 sm:basis-0">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <label htmlFor="rrsp-unused-room">Unused RRSP room from past years</label>
          <InfoTip label="What unused RRSP room is" lines={UNUSED_ROOM_TIP} />
        </div>
        <RemoveButton title="Remove unused RRSP room" onClick={remove} />
      </div>
      <MoneyInput
        id="rrsp-unused-room"
        step="500"
        autoFocus={!hasRoom} // only when the button was just pressed
        value={budget.rrspUnusedRoom}
        onChange={(rrspUnusedRoom) => update({ rrspUnusedRoom })}
      />
    </div>
  );
}

function RrspWarning() {
  const { budget: { rrspUnusedRoom }, tax } = useBudget();
  const room = rrspRoom(tax.gross, rrspUnusedRoom);
  // The employer match also uses up RRSP room (CRA counts both), so warn on the total.
  if (tax.totalRrsp <= room) return null;
  return (
    <small className="mb-2 block text-danger">
      {tax.shortfall > 0 && 'This is more than your pay after deductions, so your take-home shows as $0. '}
      Total RRSP contributions exceed your estimated room of {money(room)}/yr ({RRSP.rate * 100}% of gross, capped
      at {money(RRSP.dollarLimit)}{rrspUnusedRoom > 0 && ', plus your unused room'})
    </small>
  );
}

function EmployerMatch({ onEdit }) {
  const { budget: { employerMatch: match }, update } = useBudget();
  const setEnabled = (enabled) => update({ employerMatch: { ...match, enabled } });
  if (!match.enabled) return <button type="button" className="btn-outline btn-small mb-2 block" onClick={() => setEnabled(true)}>Add employer RRSP match</button>;

  const cap = {
    dollar: `capped at ${money(match.capValue)}/yr`,
    salaryPct: `on contributions up to ${match.capValue}% of salary`,
  }[match.capType] ?? 'no cap';

  return (
    <>
      <div className="mt-2.5 mb-1 flex items-center gap-2">
        <span className="mr-auto">Employer RRSP match</span>
        <button type="button" className="btn-quiet btn-small shrink-0" onClick={onEdit}>Edit match…</button>
        <RemoveButton title="Remove employer RRSP match" onClick={() => setEnabled(false)} />
      </div>
      <small className="block text-muted">
        {match.rate}% match, {cap} · {match.deductible ? 'tax-deductible' : 'tax-neutral'}, {match.reducesNet ? 'reduces net cash' : 'employer-funded'}.
      </small>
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
        <label htmlFor="province">Province or territory</label>
        <div className="mb-2.5 flex items-center gap-2">
          <ProvinceSelect className="mb-0" id="province" value={province.code} onChange={(code) => update({ province: code })} />
          <button type="button" className="btn-quiet btn-small shrink-0" onClick={() => setOpen('rates')}>Edit rates…</button>
        </div>

        <div className="flex flex-wrap items-end gap-x-4">
          <div className="min-w-0 grow basis-32 sm:basis-0">
            <label htmlFor="salary">Gross annual salary</label>
            <MoneyInput id="salary" step="1000" value={budget.salary} onChange={(salary) => update({ salary })} />
          </div>
          <UnusedRoom />
        </div>

        <RrspContribution />
        <RrspWarning />
        <button type="button" className="tour-maximize btn-outline btn-small mb-2" onClick={() => setOpen('maximize')}>Maximize tax savings…</button>

        <EmployerMatch onEdit={() => setOpen('match')} />
        <RrspOptimizer />
        <TaxTable />
        <TaxRatesNote province={province.code} />

        <small className="mt-4 block text-muted">
          Estimate only — employment income with the Basic Personal Amount and the credits for {pension}, EI and employment,
          but no others. Includes federal + provincial tax, {TAX_NOTES[province.code] ?? TAX_NOTES.default}
        </small>
        <NotAdvice />
      </section>

      {OpenDialog && <OpenDialog onClose={() => setOpen(null)} />}
    </BudgetPage>
  );
}
