// "Edit rates…": the user's own tax numbers for their province.
import { useState } from 'react';
import { sortBrackets } from '../domain/tax.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { Dialog } from './Dialog.jsx';
import { NumberInput } from './NumberInput.jsx';

const toPercent = (rate) => +(rate * 100).toFixed(4);
const toAmount = (typed) => Math.max(0, Number(typed) || 0);

// The last bracket is the open-ended top one, so its threshold can't be edited.
function BracketRow({ bracket, isTop, canRemove, onEdit, onRemove }) {
  return (
    <div className="mb-1.5 grid grid-cols-[auto_1fr_auto_4.5rem_auto_1.8rem] items-center gap-1.5 text-sm">
      <span>up to $</span>
      <NumberInput
        className="mb-0 px-2 py-1.5"
        aria-label="Up to"
        min="0"
        step="1"
        value={isTop ? '' : bracket.upTo}
        placeholder={isTop ? 'and up' : undefined}
        disabled={isTop}
        onChange={(typed) => onEdit({ upTo: toAmount(typed) })}
      />
      <span>@</span>
      <NumberInput
        className="mb-0 px-2 py-1.5"
        aria-label="Rate"
        min="0"
        step="0.01"
        value={toPercent(bracket.rate)}
        onChange={(typed) => onEdit({ rate: toAmount(typed) / 100 })}
      />
      <span>%</span>
      <button type="button" className="icon-button text-xl" aria-label="Remove bracket" disabled={!canRemove} onClick={onRemove}>×</button>
    </div>
  );
}

export function ProvinceRatesDialog({ onClose }) {
  const { budget, province, update } = useBudget();
  // Nothing is kept until Save.
  const [brackets, setBrackets] = useState(province.brackets);
  const [bpa, setBpa] = useState(province.bpa);
  const [creditRate, setCreditRate] = useState(province.creditRate);

  function removeBracket(i) {
    const left = brackets.toSpliced(i, 1);
    setBrackets(left.with(-1, { ...left.at(-1), upTo: Infinity }));
  }

  // A new bracket goes just below the open-ended top one.
  function addBracket() {
    setBrackets(brackets.toSpliced(-1, 0, { upTo: 0, rate: brackets.at(-1).rate }));
  }

  function save(override) {
    const { [province.code]: _, ...others } = budget.provinceOverrides;
    update({ provinceOverrides: override ? { ...others, [province.code]: override } : others });
    onClose();
  }

  return (
    <Dialog
      title={`Edit ${province.name} tax rates`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-quiet" onClick={() => save(null)}>Reset to defaults</button>
          <button type="button" onClick={() => save({ brackets: sortBrackets(brackets), bpa, creditRate })}>Save</button>
        </>
      }
    >
      <p className="rounded bg-note px-3 py-2">
        ⚠️ Overrides the built-in 2026 numbers for this province, on this device only. Use{' '}
        <strong>Reset to defaults</strong> to restore them.
      </p>

      <small className="mb-2 block text-muted">Brackets — each row taxes income up to its threshold; the last row is the open-ended top rate.</small>
      {brackets.map((bracket, i) => (
        <BracketRow
          key={i}
          bracket={bracket}
          isTop={i === brackets.length - 1}
          canRemove={brackets.length > 1}
          onEdit={(patch) => setBrackets(brackets.with(i, { ...bracket, ...patch }))}
          onRemove={() => removeBracket(i)}
        />
      ))}
      <button type="button" className="btn-outline btn-small mt-1" onClick={addBracket}>+ Add bracket</button>

      <div className="mt-4 grid gap-x-4 sm:grid-cols-2">
        <label>
          Basic Personal Amount ($)
          <NumberInput min="0" step="1" value={bpa} onChange={(typed) => setBpa(toAmount(typed))} />
        </label>
        <label>
          BPA credit rate (%)
          <NumberInput min="0" step="0.01" value={toPercent(creditRate)} onChange={(typed) => setCreditRate(toAmount(typed) / 100)} />
        </label>
      </div>
    </Dialog>
  );
}
