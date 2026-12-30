// The main menu's light/dark buttons and color themes.
import { MODES, THEMES } from '../constants/appearance.js';
import { useAppearance } from '../hooks/useAppearance.js';
import { Tabs } from './Tab.jsx';

export function AppearanceMenu() {
  const [appearance, setAppearance] = useAppearance();

  return (
    <>
      <li className="mt-2 border-t border-line pt-3">
        <Tabs label="Light or dark" options={MODES} value={appearance.mode} onChange={(mode) => setAppearance({ ...appearance, mode })} />
      </li>
      <li>
        <div className="flex justify-between" role="group" aria-label="Color theme">
          {THEMES.map(({ label, light, dark }) => (
            <button
              key={label}
              type="button"
              className="grid size-10 place-items-center border-2 border-transparent bg-transparent p-0 hover:border-transparent hover:bg-raised aria-pressed:border-ink"
              aria-label={label}
              title={label}
              aria-pressed={light === appearance.light}
              onClick={() => setAppearance({ ...appearance, light, dark })}
            >
              <span className="coin size-6 bg-primary" data-theme={light} />
            </button>
          ))}
        </div>
      </li>
    </>
  );
}
