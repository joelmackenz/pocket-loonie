/** Lets the built app be installed and open offline (see sw.js), and keeps its saved data. */
export function registerApp() {
  if (import.meta.env.PROD) navigator.serviceWorker?.register(`${import.meta.env.BASE_URL}sw.js`);
  // Once installed, ask the browser not to clear the saved budget when the device runs low on space.
  if (matchMedia('(display-mode: standalone)').matches) navigator.storage?.persist?.();
}
