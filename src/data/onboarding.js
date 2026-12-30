// Whether the user has been through Get started.
import { STORAGE_KEYS } from '../constants/storage-keys.js';
import { AppStorage } from './storage.js';

export function isOnboardingDone() {
  return AppStorage.getItem(STORAGE_KEYS.onboardingDone) === '1';
}

export function setOnboardingDone(done) {
  if (done) AppStorage.setItem(STORAGE_KEYS.onboardingDone, '1');
  else AppStorage.remove(STORAGE_KEYS.onboardingDone);
}
