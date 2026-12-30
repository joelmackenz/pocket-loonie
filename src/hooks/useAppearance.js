// Light or dark mode and the color theme, set as data-theme on <html>. index.html does the same
// before the first paint, so the page doesn't flash the wrong colors.
import Chart from 'chart.js/auto';
import { useLayoutEffect, useState } from 'react';
import { loadAppearance, saveAppearance } from '../data/appearance.js';
import { themeColor } from '../utils/theme-color.js';

const deviceIsDark = matchMedia('(prefers-color-scheme: dark)');

function apply({ mode, light, dark }) {
  const isDark = mode === 'dark' || (mode === 'auto' && deviceIsDark.matches);
  document.documentElement.dataset.theme = isDark ? dark : light;

  document.querySelector('meta[name="theme-color"]').content = themeColor('page');
  Chart.defaults.color = themeColor('muted');
  Chart.defaults.borderColor = themeColor('line');
  Object.values(Chart.instances).forEach((chart) => chart.update('none'));
}

/** Returns [appearance, setAppearance]; see loadAppearance for its shape. */
export function useAppearance() {
  const [appearance, setAppearance] = useState(loadAppearance);

  // A layout effect, so the colors are in place before any chart is drawn.
  useLayoutEffect(() => {
    const refresh = () => apply(appearance);
    refresh();
    deviceIsDark.addEventListener('change', refresh);
    return () => deviceIsDark.removeEventListener('change', refresh);
  }, [appearance]);

  return [appearance, (next) => {
    setAppearance(next);
    saveAppearance(next);
  }];
}
