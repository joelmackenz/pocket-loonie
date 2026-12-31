import { Menu } from 'lucide-react';
import { useRef, useState } from 'react';
import { PERIODS, TIME_BASES } from '../constants/budget.js';
import { hasTimeBasis } from '../domain/budget.js';
import { Dropdown } from './Dropdown.jsx';
import { Tab } from './Tab.jsx';
import { Tooltip } from './Tooltip.jsx';

const BASIS_PERIODS = Object.keys(PERIODS).filter((currentPeriod) => hasTimeBasis({ currentPeriod }));
const OTHER_PERIODS = Object.keys(PERIODS).filter((period) => !BASIS_PERIODS.includes(period));

/** Day, hour and minute (`children`), with one small menu for counting work or calendar days, and a tooltip with its setting. */
function BasisGroup({ value, onChange, children }) {
  const icon = useRef(null);
  const [hinting, setHinting] = useState(false);
  const show = () => setHinting(true);
  const hide = () => setHinting(false);

  return (
    // Safari doesn't focus a clicked button, so onBlur can miss a click that closes the menu. onClick doesn't.
    <li className="flex items-center gap-1" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      <div className="flex flex-1 flex-col gap-2 border-r border-line pr-1" onClick={hide}>{children}</div>
      <span className="relative grid shrink-0 rounded-lg p-1.5 text-muted transition-colors hover:bg-raised hover:text-ink has-focus-visible:outline-2 has-focus-visible:outline-(--accent)" ref={icon}>
        <Menu className="size-4" />
        {/* See-through, on top of the icon: pressing it opens the browser's own menu. */}
        <select className="absolute inset-0 mb-0 size-full cursor-pointer p-0 opacity-0" aria-label="Which days to count per day, hour and minute" value={value} onChange={(e) => onChange(e.target.value)}>
          {Object.entries(TIME_BASES).map(([basis, text]) => <option key={basis} value={basis}>{text}</option>)}
        </select>
      </span>
      {hinting && <Tooltip anchor={icon} lines={[TIME_BASES[value]]} />}
    </li>
  );
}

/** Menu of time periods. `value` is { currentPeriod, timeBasis }, and `onChange` gets what changed. Other props go to Dropdown. */
export function PeriodMenu({ value, onChange, ...props }) {
  const menu = useRef(null);

  function pick(currentPeriod) {
    onChange({ currentPeriod });
    menu.current.open = false;
    menu.current.querySelector('summary').focus(); // the clicked button is hidden now
  }

  const tab = (period) => (
    <Tab key={period} className="w-full text-left" active={period === value.currentPeriod} onClick={() => pick(period)}>{PERIODS[period].menuLabel}</Tab>
  );

  return (
    <Dropdown menuClassName="period-tabs" ref={menu} {...props}>
      {OTHER_PERIODS.map((period) => <li key={period}>{tab(period)}</li>)}
      <BasisGroup value={value.timeBasis} onChange={(timeBasis) => onChange({ timeBasis })}>{BASIS_PERIODS.map(tab)}</BasisGroup>
    </Dropdown>
  );
}
