// "Edit match…": the employer's RRSP match settings.
import { useState } from 'react';
import { MATCH_CAPS } from '../constants/budget.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { Dialog, RadioGroup } from './Dialog.jsx';
import { NumberInput } from './NumberInput.jsx';

export function MatchDialog({ onClose }) {
  const { budget, update } = useBudget();
  const [match, setMatch] = useState(budget.employerMatch); // nothing is kept until Save
  const edit = (patch) => setMatch({ ...match, ...patch });
  const amount = (typed) => Math.max(0, Number(typed) || 0);

  function save() {
    update({ employerMatch: match });
    onClose();
  }

  return (
    <Dialog title="Employer RRSP match" onClose={onClose} footer={<button type="button" onClick={save}>Save</button>}>
      <label htmlFor="match-rate">Match rate (%)</label>
      <NumberInput id="match-rate" min="0" step="5" value={match.rate} onChange={(typed) => edit({ rate: amount(typed) })} />

      <RadioGroup legend="Cap on the match" name="match-cap-type" options={MATCH_CAPS} value={match.capType} onChange={(capType) => edit({ capType })}>
        <NumberInput
          aria-label="Cap"
          min="0"
          step="100"
          disabled={match.capType === 'none'}
          value={match.capValue}
          onChange={(typed) => edit({ capValue: amount(typed) })}
        />
        <small className="-mt-2 block text-muted">{MATCH_CAPS.find(({ value }) => value === match.capType)?.explanation}</small>
      </RadioGroup>

      <RadioGroup
        legend="Net take-home"
        name="match-net"
        options={[
          { value: false, label: "Don't reduce my net cash — it's the employer's money" },
          { value: true, label: 'Reduce my net cash like my own contribution' },
        ]}
        value={match.reducesNet}
        onChange={(reducesNet) => edit({ reducesNet })}
      />

      <RadioGroup
        legend="Tax treatment"
        name="match-tax"
        options={[
          { value: true, label: 'Deductible — increases my tax savings' },
          { value: false, label: 'Tax-neutral — taxable benefit offsets the deduction' },
        ]}
        value={match.deductible}
        onChange={(deductible) => edit({ deductible })}
      />
    </Dialog>
  );
}
