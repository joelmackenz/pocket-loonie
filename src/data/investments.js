import { DEFAULT_OPTION, MAX_YEARS, OPTION_NAMES } from '../constants/investments.js';
import { STORAGE_KEYS } from '../constants/storage-keys.js';
import { AppStorage } from './storage.js';

/** The saved list of options with defaults filled in, or null when nothing is saved. */
export function loadOptions() {
  const saved = AppStorage.getJSON(STORAGE_KEYS.investments);
  if (!saved?.length) return null;
  // The chart draws a point per year, so a huge number would crash it on every visit.
  return saved.slice(0, OPTION_NAMES.length).map((option) => ({ ...DEFAULT_OPTION, ...option, years: Math.min(option.years, MAX_YEARS) }));
}

export function saveOptions(options) {
  AppStorage.setJSON(STORAGE_KEYS.investments, options);
}
