// Asks before a whole segment is removed, unless the user has turned that off.
import { useState } from 'react';
import { turnOffRemoveAlert } from '../data/remove-alert.js';
import { Dialog } from './Dialog.jsx';

export function RemoveSegmentDialog({ seg, onRemove, onClose }) {
  const [dontAsk, setDontAsk] = useState(false);

  function remove() {
    if (dontAsk) turnOffRemoveAlert();
    onClose();
    onRemove();
  }

  return (
    <Dialog title="Remove segment" onClose={onClose} footer={<button type="button" onClick={remove}>Remove</button>}>
      <p>
        Are you sure you want to remove <strong>{seg.name || 'this segment'}</strong>
        {seg.subsegments?.length > 0 && ' and its sub-segments'}? This can't be undone.
      </p>
      <label className="mb-0">
        <input type="checkbox" checked={dontAsk} onChange={(e) => setDontAsk(e.target.checked)} />
        Don't ask again when removing segments
      </label>
    </Dialog>
  );
}
