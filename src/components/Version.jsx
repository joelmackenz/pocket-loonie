import { VERSION } from '../constants/version.js';

/** The app's version, at the bottom of every screen. */
export function Version() {
  return <footer className="px-4 pb-4 text-center text-sm text-muted">Version {VERSION}</footer>;
}
