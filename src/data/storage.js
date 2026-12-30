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

  setItem(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* quota or file:// restriction — silently skip */
    }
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
