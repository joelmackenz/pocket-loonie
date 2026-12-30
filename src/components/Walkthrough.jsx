import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const GAP = 16; // between the card and what it points at
const EDGE = 8; // between the card and the edge of the window
const MARGIN = 6; // around what's lit up
const ARROW = 16; // size-4

const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

/** A guided tour: dims the page and points a colorful card at one thing at a time. `steps` come from constants/tours.js. */
export function Walkthrough({ steps, onClose }) {
  const [index, setIndex] = useState(0);
  const dialog = useRef(null);
  const spotlight = useRef(null);
  const card = useRef(null);
  const arrow = useRef(null);
  const next = useRef(null);
  const { target, title, text, color } = steps[index];
  const isLast = index === steps.length - 1;

  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);

  useEffect(() => {
    const element = document.querySelector(target);

    function place() {
      const lit = element.getBoundingClientRect();
      const { clientWidth, clientHeight } = dialog.current;
      const { offsetWidth: width, offsetHeight: height } = card.current;
      const middle = lit.left + lit.width / 2;

      const below = lit.bottom + GAP;
      const above = lit.top - GAP - height;
      const isBelow = below + height + EDGE <= clientHeight || above < EDGE;
      const left = clamp(middle - width / 2, EDGE, clientWidth - width - EDGE);

      Object.assign(spotlight.current.style, {
        left: `${lit.left - MARGIN}px`,
        top: `${lit.top - MARGIN}px`,
        width: `${lit.width + MARGIN * 2}px`,
        height: `${lit.height + MARGIN * 2}px`,
      });
      Object.assign(card.current.style, {
        left: `${left}px`,
        top: `${clamp(isBelow ? below : above, EDGE, clientHeight - height - EDGE)}px`,
      });
      Object.assign(arrow.current.style, {
        left: `${clamp(middle - left, ARROW, width - ARROW) - ARROW / 2}px`,
        top: `${(isBelow ? 0 : height) - ARROW / 2}px`,
      });
    }

    const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollIntoView({ behavior: isStill ? 'auto' : 'smooth', block: 'center' });
    next.current.focus();
    place();
    // Follows its target as the page scrolls, and as the pie takes its full size.
    const resizes = new ResizeObserver(place);
    resizes.observe(document.body);
    addEventListener('scroll', place);
    addEventListener('resize', place);
    return () => {
      resizes.disconnect();
      removeEventListener('scroll', place);
      removeEventListener('resize', place);
    };
  }, [target]);

  return (
    // onCancel is the Escape key.
    <dialog
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden p-0 backdrop:bg-transparent"
      aria-label="Guided tour"
      ref={dialog}
      onCancel={onClose}
    >
      {/* Its huge shadow is what dims the rest of the page. */}
      <div className="absolute rounded-xl ring-3 ring-white shadow-[0_0_0_200vmax_rgb(0_0_0/0.6)]" ref={spotlight} />
      <div className={`absolute w-72 max-w-[calc(100%-1rem)] rounded-xl p-4 text-white transition-colors duration-300 ${color}`} ref={card}>
        <span className="absolute size-4 rotate-45 bg-inherit" ref={arrow} />
        <div aria-live="polite">
          <strong className="mb-1 block pr-8 text-lg leading-tight">{title}</strong>
          <p>{text}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="mr-auto text-sm">{index + 1} of {steps.length}</span>
          {index > 0 && (
            <button type="button" className="btn-small border-white/60 bg-transparent text-white hover:border-white hover:bg-white/15 focus-visible:outline-white" onClick={() => setIndex(index - 1)}>Back</button>
          )}
          <button
            type="button"
            className="btn-small border-white bg-white text-black hover:border-white hover:bg-white/85 focus-visible:outline-white"
            ref={next}
            onClick={() => (isLast ? onClose() : setIndex(index + 1))}
          >
            {isLast ? 'Done' : 'Next'}
          </button>
        </div>
        <button type="button" className="absolute top-2 right-2 grid border-0 bg-transparent p-2 text-white hover:bg-white/15 focus-visible:outline-white" aria-label="Skip the tour" title="Skip the tour" onClick={onClose}><X /></button>
      </div>
    </dialog>
  );
}
