import { MAX_YEARS } from './investments.js';
import { ROUTES } from './routes.js';

// Get started's choices. Each field's `key` is the budget or investment option setting it fills in.
export const PRIORITIES = [
  {
    id: 'budget',
    icon: '💰',
    label: 'Track income and spending',
    desc: 'See where every dollar of your salary goes.',
    destination: ROUTES.dashboard,
    fields: [
      { key: 'salary', label: 'Gross annual salary', type: 'money', min: 0, step: 1000, default: 65000 },
    ],
  },
  {
    id: 'saving',
    icon: '🏦',
    label: 'Grow money with regular contributions',
    desc: 'See what a steady monthly amount adds up to.',
    destination: ROUTES.investments,
    fields: [
      { key: 'start', label: 'Current savings', type: 'money', min: 0, step: 100, default: 0 },
      { key: 'monthly', label: 'Monthly contribution', type: 'money', min: 0, step: 50, default: 500 },
      { key: 'rate', label: 'Interest rate (%)', type: 'number', min: 0, step: 0.5, default: 4.5 },
      { key: 'years', label: 'Time horizon (years)', type: 'number', min: 1, max: MAX_YEARS, step: 1, default: 5 },
    ],
  },
  {
    id: 'investing',
    icon: '📈',
    label: 'Project long-term investment returns',
    desc: 'See what your investments could be worth years from now.',
    destination: ROUTES.investments,
    fields: [
      { key: 'start', label: 'Starting amount', type: 'money', min: 0, step: 500, default: 10000 },
      { key: 'monthly', label: 'Monthly contribution', type: 'money', min: 0, step: 50, default: 1000 },
      { key: 'rate', label: 'Expected return (%)', type: 'number', min: 0, step: 0.5, default: 7 },
      { key: 'years', label: 'Investment horizon (years)', type: 'number', min: 1, max: MAX_YEARS, step: 1, default: 25 },
    ],
  },
  {
    id: 'rrsp',
    icon: '🧾',
    label: 'Maximize RRSP and tax return',
    desc: 'See how RRSP contributions change your tax.',
    destination: ROUTES.income,
    fields: [
      { key: 'salary', label: 'Gross annual salary', type: 'money', min: 0, step: 1000, default: 65000 },
    ],
  },
];
