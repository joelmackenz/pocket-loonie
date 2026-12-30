// ---------- Storage adapter ----------
// The app's single, swappable persistence seam. Nothing else touches localStorage
// (except index.html, before the first paint) — so porting to a native shell (React
// Native AsyncStorage, Capacitor Preferences, Electron, …) means re-implementing only this
// file against the same interface:
//
//   getItem(key)            -> string | null
//   setItem(key, value)     -> void
//   remove(key)             -> void
//   getJSON(key)            -> parsed value | null
//   setJSON(key, value)     -> void
//
// The web implementation is localStorage-backed.
export const AppStorage = {
  getItem(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  // Storage can be full or blocked, so this announces how it went and App.jsx warns the user.
  setItem(key, value) {
    let saved = true;
    try {
      localStorage.setItem(key, value);
    } catch {
      saved = false;
    }
    dispatchEvent(new CustomEvent('app-save', { detail: { key, saved } }));
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },

  // Parsed JSON read.
  getJSON(key) {
    try {
      return JSON.parse(this.getItem(key));
    } catch {
      return null;
    }
  },

  setJSON(key, value) {
    this.setItem(key, JSON.stringify(value));
  },
};
