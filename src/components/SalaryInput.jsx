import { ChevronDown } from 'lucide-react';
import { PERIODS } from '../constants/budget.js';
import { periodDivisor } from '../domain/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { toCents } from '../utils/format.js';
import { MoneyInput } from './NumberInput.jsx';
import { PeriodMenu } from './PeriodMenu.jsx';

/** "$ [gross salary] per [period]". Typed in per any time period, but always kept per year. `per` and `onPerChange` are PeriodMenu's. */
export function SalaryInput({ per, onPerChange, ...props }) {
  const { budget: { salary }, updateProfile } = useBudget();
  const divisor = periodDivisor(per);
  const { label } = PERIODS[per.currentPeriod];

  return (
    <div className="mx-auto grid max-w-sm grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2">
      <MoneyInput
        key={divisor} // so a half-typed amount isn't carried over to another period
        step={divisor === 1 ? 1000 : 1}
        value={toCents(salary / divisor)}
        onChange={(typed) => updateProfile({ salary: toCents(typed * divisor) })}
        {...props}
      />
      <span className="mb-4">per</span>
      <PeriodMenu
        button={<>{label} <ChevronDown /></>}
        label={`Salary per ${label}`}
        className="mb-4 rounded-lg border border-field bg-card px-1 py-1.5"
        value={per}
        onChange={onPerChange}
      />
    </div>
  );
}
