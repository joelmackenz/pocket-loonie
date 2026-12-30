// "Reset my data": asks first, then starts the app over as if it were new.
import { ROUTES } from '../constants/routes.js';
import { resetData } from '../data/reset.js';
import { Dialog } from './Dialog.jsx';

export function ResetDialog({ onClose }) {
  function reset() {
    resetData();
    location.hash = ROUTES.getStarted;
    location.reload();
  }

  return (
    <Dialog title="Reset my data" onClose={onClose} footer={<button type="button" onClick={reset}>Reset my data</button>}>
      <p>Are you sure you want to reset your data? This deletes your budget, saved templates, investments and appearance settings, and can't be undone.</p>
    </Dialog>
  );
}
