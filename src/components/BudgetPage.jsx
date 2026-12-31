// The frame around Dashboard and RRSP planner: a title with the time period, which drives every amount.
import { Menu } from 'lucide-react';
import { hasTimeBasis } from '../domain/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { PageTitle } from './PageTitle.jsx';
import { PeriodLink } from './PeriodLink.jsx';
import { PeriodMenu } from './PeriodMenu.jsx';

/** The quieter end of a heading, such as "per month" or "per day (work days)". */
export function PerPeriod() {
  const { budget } = useBudget();
  const basis = hasTimeBasis(budget) ? ` (${budget.timeBasis} days)` : '';
  return <span className="font-light text-ink/60">per <PeriodLink />{basis}</span>;
}

export function BudgetPage({ title, children }) {
  const { budget, update } = useBudget();
  const menu = <PeriodMenu id="period-menu" button={<Menu />} label="View by" className="tour-period shrink-0" value={budget} onChange={update} />;
  return (
    // data-period picks the period's color in styles.css.
    <main className="budget-page mx-auto max-w-[900px] px-4 py-4" data-period={budget.currentPeriod}>
      <PageTitle className="sticky top-0 z-5 bg-page" menu={menu}>{title} <PerPeriod /></PageTitle>
      {children}
    </main>
  );
}
