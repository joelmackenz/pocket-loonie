// The one budget shared by every screen and the menu. Each change is saved right away.
import { createContext, use, useMemo, useState } from 'react';
import { loadBudget, saveBudget } from '../data/budget.js';
import { budgetProvince, budgetTax, starterSegments } from '../domain/budget.js';

const BudgetContext = createContext(null);

export function BudgetProvider({ children }) {
  const [stored, setStored] = useState(loadBudget);

  const value = useMemo(() => {
    const budget = { ...stored, segments: stored.segments ?? starterSegments(stored) };
    const save = (next) => {
      setStored(next);
      saveBudget(next);
    };
    return {
      budget,
      tax: budgetTax(budget),
      province: budgetProvince(budget),
      update: (patch) => save({ ...budget, ...patch }),
      // Leaves a new user's segments unset, so the starter ones are sized for their own income.
      updateProfile: (patch) => save({ ...stored, ...patch }),
    };
  }, [stored]);

  return <BudgetContext value={value}>{children}</BudgetContext>;
}

/**
 * budget: every saved setting (see DEFAULT_BUDGET) · tax: its yearly tax breakdown (computeTax)
 * province: its province's tax data · update(patch): changes and saves settings
 * updateProfile(patch): the same, for income and province set outside the budget itself
 */
export const useBudget = () => use(BudgetContext);
