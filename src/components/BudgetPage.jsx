// The frame around Dashboard and RRSP planner: a title with the time period, which drives every amount.
import { Menu } from 'lucide-react';
import { useRef } from 'react';
import { PERIODS, TIME_BASES } from '../constants/budget.js';
import { hasTimeBasis } from '../domain/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { Dropdown } from './Dropdown.jsx';
import { Tab, Tabs } from './Tab.jsx';

/** The quieter end of a heading, such as "per month" or "per day (work days)". */
export function PerPeriod() {
  const { budget } = useBudget();
  const basis = hasTimeBasis(budget) ? ` (${budget.timeBasis} days)` : '';
  return <span className="font-light text-ink/60">per {PERIODS[budget.currentPeriod].label}{basis}</span>;
}

function PeriodMenu() {
  const { budget, update } = useBudget();
  const menu = useRef(null);

  function pick(currentPeriod) {
    update({ currentPeriod });
    // Day, hour and minute leave the menu open for the work/calendar days choice.
    if (hasTimeBasis({ currentPeriod })) return;
    menu.current.open = false;
    menu.current.querySelector('summary').focus(); // the clicked button is hidden now
  }

  return (
    <Dropdown button={<Menu />} label="View by" className="shrink-0" menuClassName="period-tabs" ref={menu}>
      {Object.entries(PERIODS).map(([period, { menuLabel }]) => (
        <li key={period}><Tab className="w-full" active={period === budget.currentPeriod} onClick={() => pick(period)}>{menuLabel}</Tab></li>
      ))}
      {hasTimeBasis(budget) && (
        <li><Tabs label="Which days to count" options={TIME_BASES} value={budget.timeBasis} onChange={(timeBasis) => update({ timeBasis })} /></li>
      )}
    </Dropdown>
  );
}

export function BudgetPage({ title, children }) {
  const { budget } = useBudget();
  return (
    // data-period picks the period's color in styles.css.
    <main className="budget-page mx-auto max-w-[900px] px-4 py-4" data-period={budget.currentPeriod}>
      <header className="sticky top-0 z-5 flex items-center justify-between gap-2 bg-page py-3">
        <h1 className="mb-0 text-[clamp(1.5rem,6vw,2.6rem)] font-extrabold tracking-[-0.02em]">{title} <PerPeriod /></h1>
        <PeriodMenu />
      </header>
      {children}
    </main>
  );
}
