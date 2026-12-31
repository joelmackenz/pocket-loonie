// The shared nav, and the screen matching the URL hash.
import { useEffect, useLayoutEffect, useState } from 'react';
import { SiteNav } from './components/SiteNav.jsx';
import { Version } from './components/Version.jsx';
import { Walkthrough } from './components/Walkthrough.jsx';
import { ROUTES } from './constants/routes.js';
import { TOURS } from './constants/tours.js';
import { isOnboardingDone } from './data/onboarding.js';
import { useRoute } from './hooks/useRoute.js';
import { About } from './screens/About.jsx';
import { Dashboard } from './screens/Dashboard.jsx';
import { IncomeTax } from './screens/IncomeTax.jsx';
import { GetStarted } from './screens/GetStarted.jsx';
import { Investments } from './screens/Investments.jsx';
import { TaxLinks } from './screens/TaxLinks.jsx';
import { SaveAsApp } from './screens/SaveAsApp.jsx';

const SCREENS = {
  [ROUTES.getStarted]: { title: 'Get started — Pocket Loonie', Screen: GetStarted },
  [ROUTES.dashboard]: { title: 'Dashboard — Pocket Loonie', Screen: Dashboard },
  [ROUTES.income]: { title: 'RRSP planner — Pocket Loonie', Screen: IncomeTax },
  [ROUTES.investments]: { title: 'Investment Planner — Pocket Loonie', Screen: Investments },
  [ROUTES.tips]: { title: 'RRSP & tax links — Pocket Loonie', Screen: TaxLinks },
  [ROUTES.about]: { title: 'About — Pocket Loonie', Screen: About },
  [ROUTES.saveAsApp]: { title: 'Save As Phone App — Pocket Loonie', Screen: SaveAsApp },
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
  const [touring, setTouring] = useState(null); // the route Get started just led to
  const route = Object.hasOwn(SCREENS, hash) ? hash : ROUTES.getStarted;
  // Someone who has done Get started goes straight to Dashboard.
  const skipGetStarted = route === ROUTES.getStarted && isOnboardingDone();
  const { title, Screen } = SCREENS[route];

  // Runs before the walkthrough scrolls to its first step.
  useLayoutEffect(() => {
    if (skipGetStarted) {
      location.replace(ROUTES.dashboard);
      return;
    }
    document.title = title;
    scrollTo(0, 0);
  }, [skipGetStarted, title]);

  return (
    <>
      <SaveWarning />
      <SiteNav route={route} />
      {!skipGetStarted && <Screen onFinish={setTouring} />}
      <Version />
      {touring === route && TOURS[route] && <Walkthrough steps={TOURS[route]} onClose={() => setTouring(null)} />}
    </>
  );
}
