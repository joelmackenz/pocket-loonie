import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { PERIODS } from '../constants/budget.js';
import { periodDivisor } from '../domain/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { money, toCents } from '../utils/format.js';
import { MoneyInput } from './NumberInput.jsx';
import { PeriodMenu } from './PeriodMenu.jsx';

/**
 * "$ [gross salary] per [period]". Typed in per any time period, but always kept per year. The period
 * is only for typing: it starts as the given one, and doesn't change the budget's.
 */
export function SalaryInput({ id, currentPeriod = 'year', timeBasis = 'work' }) {
  const { budget: { salary }, updateProfile } = useBudget();
  const [per, setPer] = useState({ currentPeriod, timeBasis });
  const divisor = periodDivisor(per);
  const { label } = PERIODS[per.currentPeriod];

  return (
    <>
      <div className="mx-auto grid max-w-sm grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2">
        <MoneyInput
          key={divisor} // so a half-typed amount isn't carried over to another period
          id={id}
          step={divisor === 1 ? 1000 : 1}
          value={toCents(salary / divisor)}
          onChange={(typed) => updateProfile({ salary: toCents(typed * divisor) })}
        />
        <span className="mb-4">per</span>
        <PeriodMenu
          button={<>{label} <ChevronDown /></>}
          label={`Salary per ${label}`}
          className="mb-4 rounded-lg border border-field bg-card px-1 py-1.5"
          value={per}
          onChange={(patch) => setPer({ ...per, ...patch })}
        />
      </div>
      {divisor !== 1 && <small className="block text-center text-muted">= {money(salary)} per year</small>}
    </>
  );
}
