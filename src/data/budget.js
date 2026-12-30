// Reads and saves the budget and the user's own templates.
import { DEFAULT_BUDGET, DEFAULT_TEMPLATES } from '../constants/budget.js';
import { STORAGE_KEYS } from '../constants/storage-keys.js';
import { mergeBudget } from '../domain/budget.js';
import { AppStorage } from './storage.js';

/** What's stored, or null. Use loadBudget() for a complete budget. */
export function savedBudget() {
  return AppStorage.getJSON(STORAGE_KEYS.budget);
}

/** The saved budget with defaults filled in. */
export function loadBudget() {
  return mergeBudget(DEFAULT_BUDGET, savedBudget() ?? {});
}

export function saveBudget(budget) {
  AppStorage.setJSON(STORAGE_KEYS.budget, budget);
}

// ---------- Templates ----------
function savedTemplates() {
  return AppStorage.getJSON(STORAGE_KEYS.budgetTemplates) ?? {};
}

export function loadTemplates() {
  return { ...DEFAULT_TEMPLATES, ...savedTemplates() };
}

export function saveTemplate(name, segments) {
  AppStorage.setJSON(STORAGE_KEYS.budgetTemplates, { ...savedTemplates(), [name]: segments });
}

export function deleteTemplate(name) {
  const { [name]: _, ...rest } = savedTemplates();
  AppStorage.setJSON(STORAGE_KEYS.budgetTemplates, rest);
}
