// The bar at the top of every screen, with the main menu.
import { ChevronDown } from 'lucide-react';
import { useRef, useState } from 'react';
import coinFlip from '../assets/coin-flip.wav';
import { ROUTES } from '../constants/routes.js';
import { setOnboardingDone } from '../data/onboarding.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { AppearanceMenu } from './AppearanceMenu.jsx';
import { Dropdown } from './Dropdown.jsx';
import { ProvinceSelect } from './ProvinceSelect.jsx';
import { ResetDialog } from './ResetDialog.jsx';

// The menu's links, under headings that aren't links themselves.
const LINK_GROUPS = {
  'Pocket Loonie': [
    { route: ROUTES.dashboard, label: 'Dashboard' },
    { route: ROUTES.getStarted, label: 'Get started' },
  ],
  Tools: [
    { route: ROUTES.investments, label: 'Investments' },
    { route: ROUTES.income, label: 'RRSP planner' },
  ],
  Resources: [
    { route: ROUTES.tips, label: 'RRSP & tax links' },
  ],
  'App info': [
    { route: ROUTES.saveAsApp, label: 'Save As Phone App' },
    { route: ROUTES.about, label: 'About' },
  ],
};

// Decoded ahead of time, because an <audio> element starts with a noticeable lag.
const audio = new AudioContext();
const QUIET_START = 0.09; // seconds of near-silence at the start of the file
let flipSound;
let playing;
fetch(coinFlip)
  .then((response) => response.arrayBuffer())
  .then((data) => audio.decodeAudioData(data))
  .then((decoded) => { flipSound = decoded; })
  .catch(() => {}); // the coin just stays silent

const wakeAudio = () => audio.resume(); // browsers keep sound off until the first press

function playFlip() {
  wakeAudio();
  if (!flipSound) return;
  playing?.stop(); // starts over if it's still playing
  playing = new AudioBufferSourceNode(audio, { buffer: flipSound });
  playing.connect(audio.destination);
  playing.start(0, QUIET_START);
}

function spin(coin) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  coin.animate({ transform: ['rotateY(0)', 'rotateY(360deg)'] }, { duration: 700, easing: 'ease-out' });
}

const SPELLED_MS = 1500;
const TAGLINE_MS = 3000; // includes a short wait while the name slides back

/** PL on the coin. Pressing it opens Dashboard, flips the coin with a sound and spells out the name beside it for a moment, then the tagline. */
function Logo() {
  const [showing, setShowing] = useState(null); // 'name' | 'tagline' | null
  const spelled = showing === 'name';
  const timer = useRef(null);

  function handleClick(e) {
    playFlip();
    spin(e.currentTarget.firstElementChild);
    setShowing('name');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setShowing('tagline');
      timer.current = setTimeout(() => setShowing(null), TAGLINE_MS);
    }, SPELLED_MS);
  }

  const motion = 'transition-all duration-500 ease-in-out motion-reduce:transition-none';
  // The letters after P and L, which grow from no width. They need w-max below, or the coin's width squeezes them to nothing.
  const rest = (letters) => (
    <span className={`grid ${motion} ${spelled ? 'grid-cols-[1fr]' : 'grid-cols-[0fr] opacity-0'}`}>
      <span className="overflow-hidden font-normal whitespace-pre">{letters}</span>
    </span>
  );

  return (
    // The coin's outline would cut off the link's focus ring, so it sits inside the link.
    <a href={ROUTES.dashboard} aria-label="Pocket Loonie Dashboard" className="relative rounded-full no-underline" onPointerDown={wakeAudio} onClick={handleClick}>
      <span className="coin block size-10 bg-loonie" />
      <span className="absolute inset-0 grid place-items-center font-extrabold">
        <span className="relative">
          {/* Holds PL's place on the coin, so the name slides back to that exact spot whatever its width. */}
          <span className="invisible">PL</span>
          <span className={`absolute top-0 left-0 flex w-max ${motion} ${spelled ? 'translate-x-9.5 text-ink' : 'translate-x-0 text-white'}`}>
            P{rest('ocket ')}L{rest('oonie')}
          </span>
          <span className={`pointer-events-none absolute top-0 left-0 w-max translate-x-9.5 font-normal text-ink transition-opacity ease-in-out motion-reduce:transition-none ${showing === 'tagline' ? 'delay-300' : 'opacity-0'} ${spelled ? 'duration-200' : 'duration-700'}`}>
            Budget, plan, save
          </span>
        </span>
      </span>
    </a>
  );
}

/** `route` is the current screen's, whose name is on the menu button. */
export function SiteNav({ route: current }) {
  const menu = useRef(null);
  const { budget, updateProfile } = useBudget();
  const [resetting, setResetting] = useState(false);

  const { label: page } = Object.values(LINK_GROUPS).flat().find(({ route }) => route === current);

  function handleLink(route) {
    menu.current.open = false;
    if (route === ROUTES.getStarted) setOnboardingDone(false); // or it would be skipped
  }

  return (
    <nav className="mx-auto mb-2 flex max-w-[1200px] items-center justify-between border-b border-line px-4 py-3">
      <Logo />
      <Dropdown button={<>{page} <ChevronDown /></>} label={`Menu: ${page}`} ref={menu}>
        {Object.entries(LINK_GROUPS).map(([heading, links]) => (
          <li key={heading}>
            <span className="text-sm text-muted">{heading}</span>
            <ul className="mb-1 list-none pl-3" aria-label={heading}>
              {links.map(({ route, label }) => (
                <li key={route}><a href={route} onClick={() => handleLink(route)}>{label}</a></li>
              ))}
            </ul>
          </li>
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
