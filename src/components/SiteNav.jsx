// The bar at the top of every screen, with the main menu.
import { ChevronDown } from 'lucide-react';
import { useRef, useState } from 'react';
import { ROUTES } from '../constants/routes.js';
import { setOnboardingDone } from '../data/onboarding.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { AppearanceMenu } from './AppearanceMenu.jsx';
import { Dropdown } from './Dropdown.jsx';
import { ProvinceSelect } from './ProvinceSelect.jsx';
import { ResetDialog } from './ResetDialog.jsx';

const LINKS = [
  { route: ROUTES.dashboard, label: 'Dashboard' },
  { route: ROUTES.income, label: 'Income & tax' },
  { route: ROUTES.investments, label: 'Investments' },
  { route: ROUTES.tips, label: 'RRSP strategies' },
  { route: ROUTES.planning, label: 'Planning' },
];

export function SiteNav() {
  const menu = useRef(null);
  const { budget, updateProfile } = useBudget();
  const [resetting, setResetting] = useState(false);

  function handleLink(route) {
    menu.current.open = false;
    if (route === ROUTES.planning) setOnboardingDone(false); // or it would be skipped
  }

  return (
    <nav className="mx-auto mb-2 flex max-w-[1200px] items-center justify-between border-b border-line px-4 py-3">
      <span className="flex items-center gap-2 text-lg font-medium"><span className="coin size-6 bg-loonie" />Pocket Loonie</span>
      <Dropdown button={<>Menu <ChevronDown /></>} ref={menu}>
        {LINKS.map(({ route, label }) => (
          <li key={route}><a href={route} onClick={() => handleLink(route)}>{label}</a></li>
        ))}
        <li className="mt-2 border-t border-line pt-3">
          <label htmlFor="menu-province">Province or territory</label>
          <ProvinceSelect className="mb-0" id="menu-province" value={budget.province} onChange={(province) => updateProfile({ province })} />
        </li>
        <AppearanceMenu />
        <li className="mt-2 border-t border-line pt-3">
          <button type="button" className="btn-quiet w-full" onClick={() => { menu.current.open = false; setResetting(true); }}>Reset my data</button>
        </li>
      </Dropdown>
      {resetting && <ResetDialog onClose={() => setResetting(false)} />}
    </nav>
  );
}
