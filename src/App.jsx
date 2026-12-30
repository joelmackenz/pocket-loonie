// The shared nav, and the screen matching the URL hash.
import { useEffect } from 'react';
import { SiteNav } from './components/SiteNav.jsx';
import { ROUTES } from './constants/routes.js';
import { isOnboardingDone } from './data/onboarding.js';
import { useRoute } from './hooks/useRoute.js';
import { Dashboard } from './screens/Dashboard.jsx';
import { IncomeTax } from './screens/IncomeTax.jsx';
import { Planning } from './screens/Planning.jsx';
import { Investments } from './screens/Investments.jsx';
import { RrspStrategies } from './screens/RrspStrategies.jsx';

const SCREENS = {
  [ROUTES.planning]: { title: 'Planning — Pocket Loonie', Screen: Planning },
  [ROUTES.dashboard]: { title: 'Dashboard — Pocket Loonie', Screen: Dashboard },
  [ROUTES.income]: { title: 'Income & tax — Pocket Loonie', Screen: IncomeTax },
  [ROUTES.investments]: { title: 'Investment Planner — Pocket Loonie', Screen: Investments },
  [ROUTES.tips]: { title: 'RRSP strategies — Pocket Loonie', Screen: RrspStrategies },
};

export function App() {
  const hash = useRoute();
  const route = Object.hasOwn(SCREENS, hash) ? hash : ROUTES.planning;
  // Someone who has done Planning goes straight to Dashboard.
  const skipPlanning = route === ROUTES.planning && isOnboardingDone();
  const { title, Screen } = SCREENS[route];

  useEffect(() => {
    if (skipPlanning) {
      location.replace(ROUTES.dashboard);
      return;
    }
    document.title = title;
    scrollTo(0, 0);
  }, [skipPlanning, title]);

  return (
    <>
      <SiteNav />
      {!skipPlanning && <Screen />}
    </>
  );
}
