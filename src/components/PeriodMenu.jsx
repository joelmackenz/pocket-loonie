import { useRef } from 'react';
import { PERIODS, TIME_BASES } from '../constants/budget.js';
import { hasTimeBasis } from '../domain/budget.js';
import { Dropdown } from './Dropdown.jsx';
import { Tab, Tabs } from './Tab.jsx';

/** Menu of time periods. `value` is { currentPeriod, timeBasis }, and `onChange` gets the changed one. Other props go to Dropdown. */
export function PeriodMenu({ value, onChange, ...props }) {
  const menu = useRef(null);

  function pick(currentPeriod) {
    onChange({ currentPeriod });
    // Day, hour and minute leave the menu open for the work/calendar days choice.
    if (hasTimeBasis({ currentPeriod })) return;
    menu.current.open = false;
    menu.current.querySelector('summary').focus(); // the clicked button is hidden now
  }

  return (
    <Dropdown menuClassName="period-tabs" ref={menu} {...props}>
      {Object.entries(PERIODS).map(([period, { menuLabel }]) => (
        <li key={period}><Tab className="w-full" active={period === value.currentPeriod} onClick={() => pick(period)}>{menuLabel}</Tab></li>
      ))}
      {hasTimeBasis(value) && (
        <li><Tabs label="Which days to count" options={TIME_BASES} value={value.timeBasis} onChange={(timeBasis) => onChange({ timeBasis })} /></li>
      )}
    </Dropdown>
  );
}
