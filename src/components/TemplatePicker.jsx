// Load, save and delete budget templates, or load a budget from a CSV file.
import { ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { DEFAULT_TEMPLATES } from '../constants/budget.js';
import { csvToBudget } from '../data/budget-csv.js';
import { deleteTemplate, loadTemplates, saveTemplate } from '../data/budget.js';
import { mergeBudget, resolveTemplate } from '../domain/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { Dialog } from './Dialog.jsx';

const UPLOAD = '__upload_csv__';

export function TemplatePicker() {
  const { budget, tax, update } = useBudget();
  const [templates, setTemplates] = useState(loadTemplates);
  const [selected, setSelected] = useState(''); // '' until one is picked
  const [newName, setNewName] = useState('');
  const [imported, setImported] = useState(null); // waiting for the user to confirm
  const fileInput = useRef(null);

  function pick(name) {
    if (name === UPLOAD) {
      fileInput.current.click();
      return;
    }
    setSelected(name);
    update({ segments: resolveTemplate(templates[name], tax) });
  }

  async function readFile(e) {
    const [file] = e.target.files;
    if (!file) return;
    e.target.value = ''; // so picking the same file again counts as a change
    const found = csvToBudget(await file.text());
    if (found) setImported(found);
    else alert('Unrecognised CSV format.');
  }

  function save() {
    const name = newName.trim();
    if (!name) {
      alert('Enter a template name first.');
      return;
    }
    if (Object.hasOwn(DEFAULT_TEMPLATES, name)) {
      alert('That name belongs to a built-in template. Pick another name.');
      return;
    }
    saveTemplate(name, budget.segments);
    setTemplates(loadTemplates());
    setSelected(name);
    setNewName('');
  }

  function remove() {
    if (Object.hasOwn(DEFAULT_TEMPLATES, selected)) {
      alert('Built-in templates cannot be deleted.');
      return;
    }
    deleteTemplate(selected);
    setTemplates(loadTemplates());
    setSelected('');
  }

  return (
    <details className="group mt-8 mb-4">
      <summary className="mb-3 flex list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
        <span className="transition-transform group-open:rotate-90"><ChevronRight /></span>Templates
      </summary>
      <select className="mb-2" aria-label="Template" value={selected} onChange={(e) => pick(e.target.value)}>
        <option value="" disabled>Choose a template</option>
        {Object.keys(templates).map((name) => <option key={name}>{name}</option>)}
        <option value={UPLOAD}>Upload CSV</option>
      </select>
      <input type="file" accept=".csv" hidden ref={fileInput} onChange={readFile} />
      <div className="mb-2 flex gap-2">
        <input className="mb-0" type="text" aria-label="Template name" placeholder="Template name" value={newName} onChange={(e) => setNewName(e.target.value)} />
        <button type="button" className="shrink-0" onClick={save}>Save current</button>
      </div>
      <button type="button" className="btn-quiet" disabled={!selected} onClick={remove}>Delete selected</button>

      {imported && (
        <Dialog
          title="Import CSV"
          onClose={() => setImported(null)}
          footer={
            <button type="button" onClick={() => { update(mergeBudget(budget, imported)); setImported(null); }}>Import &amp; overwrite</button>
          }
        >
          <p>Import this CSV and overwrite all current budget data?</p>
        </Dialog>
      )}
    </details>
  );
}
