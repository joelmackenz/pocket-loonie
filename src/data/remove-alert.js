// Whether to ask "Are you sure?" before removing a segment.
import { STORAGE_KEYS } from '../constants/storage-keys.js';
import { AppStorage } from './storage.js';

export function isRemoveAlertOff() {
  return AppStorage.getItem(STORAGE_KEYS.removeAlertOff) === '1';
}

export function turnOffRemoveAlert() {
  AppStorage.setItem(STORAGE_KEYS.removeAlertOff, '1');
}
