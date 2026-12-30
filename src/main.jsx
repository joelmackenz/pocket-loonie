import '@fontsource-variable/figtree';
import './styles.css';
import Chart from 'chart.js/auto';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import { BudgetProvider } from './hooks/useBudget.jsx';
import { registerApp } from './pwa/register.js';

Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BudgetProvider>
      <App />
    </BudgetProvider>
  </StrictMode>
);
registerApp();
