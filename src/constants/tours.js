import { ROUTES } from './routes.js';

// The walkthrough shown on a screen after Get started leads to it. `target` is a CSS selector for what
// a step points at, and `color` is dark enough for white text.
export const TOURS = {
  [ROUTES.dashboard]: [
    {
      target: '.tour-income',
      title: 'Your take-home pay',
      text: "What's left of your salary after tax. Press it to change your income.",
      color: 'bg-blue-700',
    },
    {
      target: '.tour-period',
      title: 'Pick a time period',
      text: 'See everything per year, month, week or even hour.',
      color: 'bg-green-700',
    },
    {
      target: '.ledger-row, .tour-add', // the first segment, or the plus button when there are none
      title: 'Split it into categories',
      text: 'Press a name or amount to change it. The arrow opens its sub-categories.',
      color: 'bg-purple-700',
    },
    {
      target: '.tour-left',
      title: 'See what you have left',
      text: "This shows how much you can still allocate, or if you've gone over.",
      color: 'bg-orange-700',
    },
    {
      target: '.tour-add',
      title: 'Add more',
      text: 'Press here to add a category.',
      color: 'bg-pink-700',
    },
    {
      target: '.tour-save',
      title: 'Keep a copy',
      text: 'Your budget stays in this browser. This menu lets you save a backup, or pick a template or colours.',
      color: 'bg-cyan-700',
    },
  ],
  [ROUTES.income]: [
    {
      target: '#salary',
      title: 'Start with your salary',
      text: 'Your RRSP room and tax savings are estimated from this.',
      color: 'bg-blue-700',
    },
    {
      target: '.tour-maximize',
      title: 'Maximize tax savings',
      text: 'Press this, then pick a strategy to see an RRSP amount and the tax it saves.',
      color: 'bg-green-700',
    },
    {
      target: '#rrsp-contribution',
      title: 'Apply it',
      text: 'Press Apply and the amount goes here, replacing what you had.',
      color: 'bg-purple-700',
    },
  ],
  // Every option card has the first three targets; the first card, option A, is the one Get started fills in.
  [ROUTES.investments]: [
    {
      target: '.tour-start',
      title: 'Your numbers are here',
      text: 'Option A has what you just entered. Change any of it at any time.',
      color: 'bg-blue-700',
    },
    {
      target: '.tour-returns',
      title: 'Pick a kind of return',
      text: 'Guaranteed uses one rate. Range shows a low, an expected and a high one.',
      color: 'bg-green-700',
    },
    {
      target: '.tour-result',
      title: 'See what it could become',
      text: 'Your future value, and how much of it is extra income.',
      color: 'bg-purple-700',
    },
    {
      target: '.tour-add-option, article:nth-of-type(3) > header', // the third option, once there's no more to add
      title: 'Compare options',
      text: 'Add up to three and see them side by side.',
      color: 'bg-orange-700',
    },
    {
      target: '.tour-growth',
      title: 'Watch it grow',
      text: 'Your options, year by year.',
      color: 'bg-pink-700',
    },
  ],
};
