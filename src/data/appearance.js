import { MODES, THEMES } from '../constants/appearance.js';
import { STORAGE_KEYS } from '../constants/storage-keys.js';
import { AppStorage } from './storage.js';

/** The saved choice: { mode, light, dark }, where light and dark name a pair from THEMES. */
export function loadAppearance() {
  const saved = AppStorage.getJSON(STORAGE_KEYS.appearance);
  const { light, dark } = THEMES.find((theme) => theme.light === saved?.light) ?? THEMES[0];
  return { mode: Object.hasOwn(MODES, saved?.mode) ? saved.mode : 'auto', light, dark };
}

export function saveAppearance(appearance) {
  AppStorage.setJSON(STORAGE_KEYS.appearance, appearance);
}
