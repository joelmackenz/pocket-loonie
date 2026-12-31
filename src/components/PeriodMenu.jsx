import { useRef } from 'react';
import { PERIODS, TIME_BASES } from '../constants/budget.js';
import { hasTimeBasis } from '../domain/budget.js';
import { Dropdown } from './Dropdown.jsx';
import { Tab } from './Tab.jsx';

/** Menu of time periods. `value` is { currentPeriod, timeBasis }, and `onChange` gets what changed. Other props go to Dropdown. */
export function PeriodMenu({ value, onChange, ...props }) {
  const menu = useRef(null);

  function pick(patch) {
    onChange(patch);
    menu.current.open = false;
    menu.current.querySelector('summary').focus(); // what was pressed is hidden now
  }

  return (
    <Dropdown menuClassName="period-tabs" ref={menu} {...props}>
      {Object.entries(PERIODS).map(([period, { menuLabel, label }]) => (
        <li key={period} className="flex items-center gap-2">
          <Tab className="text-left" active={period === value.currentPeriod} onClick={() => pick({ currentPeriod: period })}>{menuLabel}</Tab>
          {hasTimeBasis({ currentPeriod: period }) && (
            <select className="mb-0 w-auto px-2 py-1" aria-label={`Which days to count per ${label}`} value={value.timeBasis} onChange={(e) => pick({ currentPeriod: period, timeBasis: e.target.value })}>
              {Object.entries(TIME_BASES).map(([basis, text]) => <option key={basis} value={basis}>{text}</option>)}
            </select>
          )}
        </li>
      ))}
    </Dropdown>
  );
}
