// "Maximize tax savings…": picks an RRSP contribution by strategy.
import { useState } from 'react';
import { RRSP_STRATEGIES } from '../constants/budget.js';
import { budgetTax } from '../domain/budget.js';
import { maxRrspContribution } from '../domain/tax.js';
import { useBudget } from '../hooks/useBudget.jsx';
import { money } from '../utils/format.js';
import { Dialog, RadioGroup } from './Dialog.jsx';

export function MaximizeDialog({ onClose }) {
  const { budget, province, update } = useBudget();
  const [strategy, setStrategy] = useState(RRSP_STRATEGIES[0].value);

  // Goes through the real tax calculation, so it matches what the table shows on Apply.
  const contribution = maxRrspContribution(budget.salary, strategy, budget.employerMatch, province, budget.rrspUnusedRoom);
  const { rrspTaxSavings } = budgetTax(budget, contribution);

  function apply() {
    update({ rrspContribution: contribution });
    onClose();
  }

  return (
    <Dialog title="Maximize RRSP tax savings" onClose={onClose} footer={<button type="button" onClick={apply}>Apply</button>}>
      <p className="rounded bg-note px-3 py-2">
        Replaces your current <strong>{money(Math.max(0, Number(budget.rrspContribution) || 0))}/yr</strong>.
      </p>

      <RadioGroup legend="Strategy" name="maximize-strategy" options={RRSP_STRATEGIES} value={strategy} onChange={setStrategy} />

      <p className="mt-4">
        New contribution: <strong className="text-lg">{money(contribution)}/yr</strong>
        <br />
        {contribution > 0 ? <>Tax savings: about <strong>{money(rrspTaxSavings)}/yr</strong></> : 'No tax to save at this income.'}
      </p>
    </Dialog>
  );
}
