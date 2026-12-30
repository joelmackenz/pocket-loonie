import { useSyncExternalStore } from 'react';

function subscribe(onChange) {
  addEventListener('hashchange', onChange);
  return () => removeEventListener('hashchange', onChange);
}

/** The current URL hash. Change screens with a link, or by setting location.hash. */
export function useRoute() {
  return useSyncExternalStore(subscribe, () => location.hash);
}
