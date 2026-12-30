import { STORAGE_KEYS } from '../constants/storage-keys.js';
import { AppStorage } from './storage.js';

/** Deletes everything the app has saved. Reload afterwards, since open screens still hold the old data. */
export function resetData() {
  Object.values(STORAGE_KEYS).forEach((key) => AppStorage.remove(key));
}
