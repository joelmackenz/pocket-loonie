import { ChevronDown, ChevronRight } from 'lucide-react';

/** The arrow that opens or closes what's under it. `label` is what screen readers call that. */
export function ExpandButton({ expanded, label, title = expanded ? 'Collapse' : 'Expand', className = '', onClick }) {
  return (
    <button type="button" className={`icon-button hover:text-ink ${className}`} aria-expanded={expanded} aria-label={label} title={title} onClick={onClick}>
      {expanded ? <ChevronDown /> : <ChevronRight />}
    </button>
  );
}
