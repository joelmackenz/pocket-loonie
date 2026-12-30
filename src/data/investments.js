import { DEFAULT_OPTIONS, MAX_YEARS } from '../constants/investments.js';
import { STORAGE_KEYS } from '../constants/storage-keys.js';
import { AppStorage } from './storage.js';

/** The saved options with defaults filled in, or null when nothing is saved. */
export function loadOptions() {
  const saved = AppStorage.getJSON(STORAGE_KEYS.investments);
  if (!saved) return null;
  // The chart draws a point per year, so a huge number would crash it on every visit.
  const load = (id) => {
    const option = { ...DEFAULT_OPTIONS[id], ...saved[id] };
    return { ...option, years: Math.min(option.years, MAX_YEARS) };
  };
  return { a: load('a'), b: load('b') };
}

export function saveOptions(options) {
  AppStorage.setJSON(STORAGE_KEYS.investments, options);
}
