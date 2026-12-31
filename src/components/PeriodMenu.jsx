import { Menu } from 'lucide-react';
import { useRef } from 'react';
import { PERIODS, TIME_BASES } from '../constants/budget.js';
import { hasTimeBasis } from '../domain/budget.js';
import { Dropdown } from './Dropdown.jsx';
import { Tab } from './Tab.jsx';

/** A small menu icon for counting work days or calendar days. The see-through <select> on top of it is what opens. */
function BasisMenu({ label, value, onChange }) {
  return (
    <span className="relative grid shrink-0 rounded-lg p-1.5 text-muted transition-colors hover:bg-raised hover:text-ink has-focus-visible:outline-2 has-focus-visible:outline-(--accent)">
      <Menu className="size-4" />
      <select className="absolute inset-0 mb-0 size-full cursor-pointer p-0 opacity-0" aria-label={label} title={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(TIME_BASES).map(([basis, text]) => <option key={basis} value={basis}>{text}</option>)}
      </select>
    </span>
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

  return (
    <Dropdown menuClassName="period-tabs" ref={menu} {...props}>
      {Object.entries(PERIODS).map(([currentPeriod, { menuLabel, label }]) => {
        const hasBasis = hasTimeBasis({ currentPeriod });
        return (
          <li key={currentPeriod} className="flex items-center gap-1">
            <Tab className="text-left" active={currentPeriod === value.currentPeriod} onClick={() => pick(currentPeriod)}>
              {menuLabel}{hasBasis && ` (${TIME_BASES[value.timeBasis].toLowerCase()})`}
            </Tab>
            {/* Leaves the menu open, to show the new days in the parentheses. */}
            {hasBasis && <BasisMenu label={`Which days to count per ${label}`} value={value.timeBasis} onChange={(timeBasis) => onChange({ currentPeriod, timeBasis })} />}
          </li>
        );
      })}
    </Dropdown>
  );
}
