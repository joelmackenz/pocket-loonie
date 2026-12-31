import { PERIODS } from '../constants/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';

function openPeriodMenu() {
  const menu = document.getElementById('period-menu'); // in BudgetPage's title
  menu.open = true;
  menu.querySelector('summary').focus({ preventScroll: true }); // or it would cut the smooth scroll short
  scrollTo({ top: 0, behavior: 'smooth' });
}

/** The selected time period, such as "month". Pressing it scrolls up to the menu for changing it, and opens it. */
export function PeriodLink() {
  const { budget } = useBudget();
  return <button type="button" className="period-link" title="Change the time period" onClick={openPeriodMenu}>{PERIODS[budget.currentPeriod].label}</button>;
}
