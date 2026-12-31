import { Menu } from 'lucide-react';
import { useRef, useState } from 'react';
import { PERIODS, TIME_BASES } from '../constants/budget.js';
import { hasTimeBasis } from '../domain/budget.js';
import { Dropdown } from './Dropdown.jsx';
import { Tab } from './Tab.jsx';
import { Tooltip } from './Tooltip.jsx';

/** A small menu icon for counting work days or calendar days. The see-through <select> on top of it is what opens. */
function BasisMenu({ label, value, onChange, ref }) {
  return (
    <span className="relative grid shrink-0 rounded-lg p-1.5 text-muted transition-colors hover:bg-raised hover:text-ink has-focus-visible:outline-2 has-focus-visible:outline-(--accent)" ref={ref}>
      <Menu className="size-4" />
      <select className="absolute inset-0 mb-0 size-full cursor-pointer p-0 opacity-0" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(TIME_BASES).map(([basis, text]) => <option key={basis} value={basis}>{text}</option>)}
      </select>
    </span>
  );
}

/** Day, hour and minute also get a BasisMenu, and a tooltip with the days it's set to. */
function PeriodRow({ period, value, onPick, onChange }) {
  const { menuLabel, label } = PERIODS[period];
  const basisMenu = useRef(null);
  const [hinting, setHinting] = useState(false);
  const show = () => setHinting(true);
  const hide = () => setHinting(false);
  const tab = <Tab className="text-left" active={period === value.currentPeriod} onClick={() => { hide(); onPick(); }}>{menuLabel}</Tab>;

  if (!hasTimeBasis({ currentPeriod: period })) return <li className="flex">{tab}</li>;
  return (
    <li className="flex items-center gap-1" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      {tab}
      <BasisMenu label={`Which days to count per ${label}`} value={value.timeBasis} onChange={(timeBasis) => onChange({ currentPeriod: period, timeBasis })} ref={basisMenu} />
      {hinting && <Tooltip anchor={basisMenu} lines={[TIME_BASES[value.timeBasis]]} />}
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

  return (
    <Dropdown menuClassName="period-tabs" ref={menu} {...props}>
      {Object.keys(PERIODS).map((period) => (
        <PeriodRow key={period} period={period} value={value} onPick={() => pick(period)} onChange={onChange} />
      ))}
    </Dropdown>
  );
}
