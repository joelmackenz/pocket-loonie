import { X } from 'lucide-react';

export function RemoveButton({ title = 'Remove', onClick }) {
  return <button type="button" className="icon-button" title={title} aria-label={title} onClick={onClick}><X /></button>;
}
