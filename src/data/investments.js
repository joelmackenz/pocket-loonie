import { DEFAULT_OPTIONS } from '../constants/investments.js';
import { STORAGE_KEYS } from '../constants/storage-keys.js';
import { AppStorage } from './storage.js';

/** The saved options with defaults filled in, or null when nothing is saved. */
export function loadOptions() {
  const saved = AppStorage.getJSON(STORAGE_KEYS.investments);
  if (!saved) return null;
  return { a: { ...DEFAULT_OPTIONS.a, ...saved.a }, b: { ...DEFAULT_OPTIONS.b, ...saved.b } };
}

export function saveOptions(options) {
  AppStorage.setJSON(STORAGE_KEYS.investments, options);
}
