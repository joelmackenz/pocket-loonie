// The shared nav, and the screen matching the URL hash.
import { useEffect, useState } from 'react';
import { SiteNav } from './components/SiteNav.jsx';
import { ROUTES } from './constants/routes.js';
import { isOnboardingDone } from './data/onboarding.js';
import { useRoute } from './hooks/useRoute.js';
import { About } from './screens/About.jsx';
import { Dashboard } from './screens/Dashboard.jsx';
import { IncomeTax } from './screens/IncomeTax.jsx';
import { Planning } from './screens/Planning.jsx';
import { Investments } from './screens/Investments.jsx';
import { RrspStrategies } from './screens/RrspStrategies.jsx';

const SCREENS = {
  [ROUTES.planning]: { title: 'Planning — Pocket Loonie', Screen: Planning },
  [ROUTES.dashboard]: { title: 'Dashboard — Pocket Loonie', Screen: Dashboard },
  [ROUTES.income]: { title: 'RRSP planner — Pocket Loonie', Screen: IncomeTax },
  [ROUTES.investments]: { title: 'Investment Planner — Pocket Loonie', Screen: Investments },
  [ROUTES.tips]: { title: 'RRSP strategies — Pocket Loonie', Screen: RrspStrategies },
  [ROUTES.about]: { title: 'About — Pocket Loonie', Screen: About },
};

// Stays up until the thing that failed to save goes through.
function SaveWarning() {
  const [failed, setFailed] = useState(null); // its storage key

  useEffect(() => {
    const onSave = ({ detail: { key, saved } }) => setFailed((before) => (saved ? (before === key ? null : before) : key));
    addEventListener('app-save', onSave);
    return () => removeEventListener('app-save', onSave);
  }, []);

  return (
    <div role="alert" className="sticky top-0 z-10">
      {failed && (
        <p className="mb-0 bg-note px-4 py-2 text-center">
          Your changes aren't being saved, so they'll be lost when you close this page. Your browser is out of storage space or is blocking it.
        </p>
      )}
    </div>
  );
}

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
      <SaveWarning />
      <SiteNav route={route} />
      {!skipPlanning && <Screen />}
    </>
  );
}
