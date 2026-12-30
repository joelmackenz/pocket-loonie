import { Info } from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const GAP = 6; // between the tooltip and what it explains
const EDGE = 8; // between the tooltip and the edge of the window

/** A tooltip next to the element in the `anchor` ref: below it, or above when there's no room. */
export function Tooltip({ anchor, lines, above = false, id }) {
  const tip = useRef(null);

  useLayoutEffect(() => {
    const { style } = tip.current;
    style.left = 0; // back to its full width before measuring
    const { width, height } = tip.current.getBoundingClientRect();
    const target = anchor.current.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;

    const below = target.bottom + GAP;
    const top = above || below + height + EDGE > clientHeight ? target.top - height - GAP : below;
    const left = Math.max(EDGE, Math.min(target.left, clientWidth - width - EDGE));
    style.top = `${top + scrollY}px`;
    style.left = `${left + scrollX}px`;
  });

  return createPortal(
    <div className="calc-tooltip" role="tooltip" id={id} ref={tip}>
      {lines.map((line, i) => <div key={i}>{line}</div>)}
    </div>,
    document.body
  );
}

/** Text with a tooltip on hover, focus or tap. CalcNumber and ProvinceName are built on this. */
export function Explained({ lines, className = '', tabIndex = 0, children }) {
  const anchor = useRef(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  const show = () => setOpen(true);
  const hide = () => setOpen(false);

  return (
    <span
      className={`has-calc-tooltip ${className}`}
      ref={anchor}
      tabIndex={tabIndex}
      aria-describedby={open ? id : undefined}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {open && <Tooltip anchor={anchor} lines={lines} id={id} />}
    </span>
  );
}

/** An info icon that explains what's next to it. `label` is what screen readers call the icon. */
export function InfoTip({ label, lines }) {
  return (
    <Explained className="flex border-b-0 p-1 text-muted" lines={lines}>
      <Info role="img" aria-label={label} />
    </Explained>
  );
}
