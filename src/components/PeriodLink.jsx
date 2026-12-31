import { PERIODS } from '../constants/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { openTopMenu } from '../utils/open-top-menu.js';

/** The selected time period, such as "month". Pressing it scrolls up to the menu for changing it, and opens it. */
export function PeriodLink() {
  const { budget } = useBudget();
  return <button type="button" className="period-link" title="Change the time period" onClick={() => openTopMenu('period-menu')}>{PERIODS[budget.currentPeriod].label}</button>;
}
