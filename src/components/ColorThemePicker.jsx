// A pop-up to recolor the budget categories with a ready-made set of colors.
import { COLOR_THEMES } from '../constants/budget.js';
import { recolorSegment } from '../domain/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { Dialog } from './Dialog.jsx';

/** Open for as long as it's rendered, like Dialog. */
export function ColorThemePicker({ onClose }) {
  const { budget, update } = useBudget();

  function use(colors) {
    update({ segments: budget.segments.map((seg, i) => recolorSegment(seg, colors[i % colors.length])) });
    onClose();
  }

  return (
    <Dialog title="Colour themes" onClose={onClose}>
      <p>Picking one replaces your category colours. Sub-categories get lighter shades of them.</p>
      <ul className="list-none pl-0">
        {Object.entries(COLOR_THEMES).map(([name, colors]) => (
          <li key={name} className="mb-2">
            <button type="button" className="btn-outline flex w-full flex-wrap items-center justify-between gap-2 text-left" onClick={() => use(colors)}>
              <span className="font-medium">{name}</span>
              <span className="flex gap-1">
                {colors.map((color) => <span key={color} className="coin size-5" style={{ background: color }} />)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
