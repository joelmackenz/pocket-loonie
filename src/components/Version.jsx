import { VERSION } from '../constants/version.js';

/** The app's version and its maker's website, at the bottom of every screen. */
export function Version() {
  return (
    <footer className="px-4 pb-4 text-center text-sm text-muted">
      Version {VERSION} · <a href="https://joelmackenzie.ca" target="_blank" rel="noopener">joelmackenzie.ca</a>
    </footer>
  );
}
