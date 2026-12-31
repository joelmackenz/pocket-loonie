// A pop-up to use, save and delete budget templates, or load a budget from a CSV file.
import { useRef, useState } from 'react';
import { DEFAULT_TEMPLATES } from '../constants/budget.js';
import { csvToBudget } from '../data/budget-csv.js';
import { deleteTemplate, loadTemplates, saveTemplate } from '../data/budget.js';
import { mergeBudget, resolveTemplate } from '../domain/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { Dialog } from './Dialog.jsx';
import { RemoveButton } from './RemoveButton.jsx';

const isBuiltIn = (name) => Object.hasOwn(DEFAULT_TEMPLATES, name);

function TemplateDialog({ onImport, onClose }) {
  const { budget, tax, update } = useBudget();
  const [templates, setTemplates] = useState(loadTemplates);
  const [newName, setNewName] = useState('');
  const fileInput = useRef(null);

  function use(segments) {
    update({ segments: resolveTemplate(segments, tax) });
    onClose();
  }

  async function readFile(e) {
    const [file] = e.target.files;
    if (!file) return;
    e.target.value = ''; // so picking the same file again counts as a change
    const found = csvToBudget(await file.text());
    if (found) onImport(found);
    else alert('Unrecognised CSV format.');
  }

  function save() {
    const name = newName.trim();
    if (!name) {
      alert('Enter a template name first.');
      return;
    }
    if (isBuiltIn(name)) {
      alert('That name belongs to a built-in template. Pick another name.');
      return;
    }
    saveTemplate(name, budget.segments);
    setTemplates(loadTemplates());
    setNewName('');
  }

  function remove(name) {
    deleteTemplate(name);
    setTemplates(loadTemplates());
  }

  return (
    <Dialog title="Budget templates" closeLabel="Close" onClose={onClose}>
      <p>A template is a ready-made budget. Picking one replaces your current categories.</p>
      <ul className="list-none pl-0">
        {Object.entries(templates).map(([name, segments]) => (
          <li key={name} className="mb-2 flex gap-2">
            <button type="button" className="btn-outline flex-1 text-left" onClick={() => use(segments)}>
              <span className="block font-medium">{name}</span>
              <small className="block text-muted">{segments.map((segment) => segment.name).join(' · ')}</small>
            </button>
            {!isBuiltIn(name) && <RemoveButton title={`Delete ${name}`} onClick={() => remove(name)} />}
          </li>
        ))}
      </ul>

      <label htmlFor="budget-template">Save your current categories as a template</label>
      <div className="mb-4 flex gap-2">
        <input id="budget-template" className="mb-0" type="text" autoComplete="off" placeholder="Budget template" value={newName} onChange={(e) => setNewName(e.target.value)} />
        <button type="button" className="shrink-0" onClick={save}>Save</button>
      </div>

      <input type="file" accept=".csv" hidden ref={fileInput} onChange={readFile} />
      <button type="button" className="btn-quiet" onClick={() => fileInput.current.click()}>Upload CSV</button>
    </Dialog>
  );
}

/** Open for as long as it's rendered, like Dialog. */
export function TemplatePicker({ onClose }) {
  const { budget, update } = useBudget();
  const [imported, setImported] = useState(null); // waiting for the user to confirm

  if (!imported) return <TemplateDialog onImport={setImported} onClose={onClose} />;
  return (
    <Dialog
      title="Import CSV"
      onClose={onClose}
      footer={<button type="button" onClick={() => { update(mergeBudget(budget, imported)); onClose(); }}>Import &amp; overwrite</button>}
    >
      <p>Import this CSV and overwrite all current budget data?</p>
    </Dialog>
  );
}
